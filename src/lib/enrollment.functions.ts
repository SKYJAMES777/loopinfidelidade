import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DEFAULT_WALLET_DESIGN,
  type WalletDesign,
  type WalletTemplate,
} from "@/lib/establishment-profile.functions";

export type EnrollResult = { cardId: string; publicToken: string; duplicate?: boolean };

export type StorePublicInfo = {
  establishmentId: string;
  name: string;
  logoUrl: string | null;
  description: string | null;
  programName: string;
  primary: string;
  secondary: string;
};

export type CardSnapshot = {
  cardId: string;
  publicToken: string;
  customerName: string;
  establishmentName: string;
  points: number;
  cashback: number;
  visits: number;
  customerCode: string;
  tier: "Bronze" | "Prata" | "Ouro" | "Diamante";
  design: WalletDesign;
  establishment: {
    description: string | null;
    phone: string | null;
    whatsapp: string | null;
    address: string | null;
    formattedAddress: string | null;
    businessHours: string | null;
  };
  programRules: {
    programName: string;
    currencyName: string;
    pointsPerVisit: number;
    pointsPerPurchase: number;
    tiers: { bronze: number; silver: number; gold: number; diamond: number };
  };
};

export type CardHistoryRow = {
  id: string;
  type: string;
  amount: number;
  note: string | null;
  createdAt: string;
};

export type CardRewardRow = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  costPoints: number;
  validityDays: number;
};

export type CardVisitRow = { id: string; createdAt: string; note: string | null };
export type CardCampaignRow = { id: string; title: string; body: string; url: string | null };

// --- Validações de CPF / e-mail ---------------------------------------------
function onlyDigits(v: string) { return (v || "").replace(/\D/g, ""); }
function isValidCpf(raw: string): boolean {
  const cpf = onlyDigits(raw);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  const calc = (slice: number) => {
    let sum = 0;
    for (let i = 0; i < slice; i += 1) sum += Number(cpf[i]) * (slice + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(cpf[9]) && calc(10) === Number(cpf[10]);
}

const cpfField = z.string().refine(isValidCpf, { message: "CPF inválido." }).transform(onlyDigits);
const emailField = z.string().trim().email("E-mail inválido.").max(180).transform((v) => v.toLowerCase());
const nameField = z.string().trim().min(3, "Informe o nome completo.").max(120)
  .refine((v) => v.split(/\s+/).length >= 2, { message: "Informe o nome completo." });

const enrollSchema = z.object({
  code: z.string().min(2).max(80),
  name: nameField,
  cpf: cpfField,
  phone: z.string().trim().min(8, "Telefone obrigatório.").max(40),
  email: z.string().trim().max(180).optional().nullable()
    .transform((v) => (v ? v.toLowerCase() : null))
    .refine((v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), { message: "E-mail inválido." }),
});

const storeCodeSchema = z.object({ code: z.string().min(2).max(80) });

export const getStorePublicInfo = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => storeCodeSchema.parse(data))
  .handler(async ({ data }): Promise<StorePublicInfo> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: qr, error } = await supabaseAdmin
      .from("qr_codes")
      .select("establishment_id, enabled, type, establishments(name, logo_url, description, wallet_design, preferences)")
      .eq("code", data.code)
      .maybeSingle();
    if (error) throw new Error("Falha ao localizar o estabelecimento.");
    if (!qr || qr.type !== "STORE" || !qr.enabled) throw new Error("QR Code inválido ou desativado.");
    const est = (qr as unknown as {
      establishment_id: string;
      establishments?: {
        name?: string; logo_url?: string | null; description?: string | null;
        wallet_design?: Record<string, unknown> | null;
        preferences?: { program_name?: string } | null;
      };
    }).establishments ?? {};
    const design = (est.wallet_design ?? {}) as Record<string, unknown>;
    const hex = (v: unknown, fb: string) =>
      typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fb;
    return {
      establishmentId: qr.establishment_id,
      name: est.name ?? "Estabelecimento",
      logoUrl: (design.logo_url as string | undefined) ?? est.logo_url ?? null,
      description: est.description ?? null,
      programName: est.preferences?.program_name ?? "Programa Fidelidade",
      primary: hex(design.primary, DEFAULT_WALLET_DESIGN.primary),
      secondary: hex(design.secondary, DEFAULT_WALLET_DESIGN.secondary),
    };
  });

export const enrollByStoreCode = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => enrollSchema.parse(data))
  .handler(async ({ data }): Promise<EnrollResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: storeQr, error: qrErr } = await supabaseAdmin
      .from("qr_codes")
      .select("establishment_id, enabled, type")
      .eq("code", data.code)
      .maybeSingle();
    if (qrErr) { console.error("[enroll] qrErr", qrErr); throw new Error("Falha ao localizar o estabelecimento."); }
    if (!storeQr || storeQr.type !== "STORE" || !storeQr.enabled) {
      throw new Error("QR Code inválido ou desativado.");
    }

    // Card existente pelo CPF neste establishment?
    const { data: existing } = await supabaseAdmin
      .from("wallet_cards")
      .select("id, public_token")
      .eq("establishment_id", storeQr.establishment_id)
      .eq("customer_cpf", data.cpf)
      .maybeSingle();

    if (existing) {
      return { cardId: existing.id, publicToken: existing.public_token, duplicate: true };
    }

    const { data: card, error: cardErr } = await supabaseAdmin
      .from("wallet_cards")
      .insert({
        establishment_id: storeQr.establishment_id,
        customer_name: data.name,
        customer_cpf: data.cpf,
        customer_email: data.email,
        customer_phone: data.phone,
        points: 0,
        enabled: true,
      })
      .select("id, public_token").single();
    if (cardErr) {
      console.error("[enroll] cardErr", cardErr);
      throw new Error("Não foi possível criar seu cartão: " + cardErr.message);
    }

    // QR Code do cliente — único por cartão, vinculado ao estabelecimento.
    let attempt = 0;
    while (attempt < 5) {
      const suffix = Math.random().toString(36).slice(2, 6);
      const customerCode = "c-" + card.id.replace(/-/g, "").slice(0, 12) + "-" + suffix;
      const { error: qrErr } = await supabaseAdmin.from("qr_codes").insert({
        establishment_id: storeQr.establishment_id,
        card_id: card.id,
        type: "CUSTOMER",
        code: customerCode,
        enabled: true,
      });
      if (!qrErr) break;
      console.error("[enroll] customerQr attempt", attempt, qrErr);
      attempt += 1;
    }

    return { cardId: card.id, publicToken: card.public_token };
  });

const snapSchema = z.object({ id: z.string().uuid() });
const tokenSchema = z.object({ token: z.string().uuid() });

async function loadSnapshotByCardId(id: string): Promise<CardSnapshot> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: card, error } = await supabaseAdmin
      .from("wallet_cards")
      .select("id, public_token, customer_name, points, establishment_id, establishments(name, wallet_design, logo_url, preferences, description, phone, whatsapp, address, formatted_address, business_hours)")
      .eq("id", id)
      .maybeSingle();
    if (error) { console.error("[snap] err", error); throw new Error("Falha ao carregar o cartão."); }
    if (!card) throw new Error("Cartão não encontrado.");

    const { count: visitsCount } = await supabaseAdmin
      .from("customer_visits")
      .select("id", { count: "exact", head: true })
      .eq("card_id", card.id);
    const visits = visitsCount ?? 0;
    const cashback = 0;

    const { data: custQr } = await supabaseAdmin
      .from("qr_codes")
      .select("code")
      .eq("card_id", card.id)
      .eq("type", "CUSTOMER")
      .maybeSingle();

    const est = (card as unknown as {
      establishments?: {
        name?: string;
        wallet_design?: unknown;
        logo_url?: string | null;
        preferences?: {
          program_name?: string;
          currency_name?: string;
          points_per_visit?: number;
          points_per_purchase?: number;
          tiers?: { bronze?: number; silver?: number; gold?: number; diamond?: number };
        } | null;
        description?: string | null;
        phone?: string | null;
        whatsapp?: string | null;
        address?: string | null;
        formatted_address?: string | null;
        business_hours?: string | null;
      };
    }).establishments ?? {};
    const estName = est.name ?? "";

    // Normaliza configuração visual do estabelecimento (template + cores + logo)
    const rawDesign = (est.wallet_design ?? {}) as Record<string, unknown>;
    const hex = (v: unknown, fb: string) =>
      typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fb;
    const tpl = rawDesign.template;
    const template: WalletTemplate =
      tpl === "minimal" || tpl === "dark" || tpl === "light" || tpl === "modern"
        ? tpl
        : DEFAULT_WALLET_DESIGN.template;
    const design: WalletDesign = {
      template,
      primary: hex(rawDesign.primary, DEFAULT_WALLET_DESIGN.primary),
      secondary: hex(rawDesign.secondary, DEFAULT_WALLET_DESIGN.secondary),
      logo_url:
        (typeof rawDesign.logo_url === "string" && rawDesign.logo_url.length > 0
          ? rawDesign.logo_url
          : est.logo_url) ?? null,
    };
    const tier = tierFromVisits(visits, est.preferences?.tiers ?? null);

    const prefs = est.preferences ?? {};
    const tiersPref = prefs.tiers ?? {};

    return {
      cardId: card.id,
      publicToken: card.public_token,
      customerName: card.customer_name,
      establishmentName: estName,
      points: card.points ?? 0,
      cashback,
      visits,
      customerCode: custQr?.code ?? card.id,
      tier,
      design,
      establishment: {
        description: est.description ?? null,
        phone: est.phone ?? null,
        whatsapp: est.whatsapp ?? null,
        address: est.address ?? null,
        formattedAddress: est.formatted_address ?? null,
        businessHours: est.business_hours ?? null,
      },
      programRules: {
        programName: prefs.program_name ?? "Programa Fidelidade",
        currencyName: prefs.currency_name ?? "Pontos",
        pointsPerVisit: prefs.points_per_visit ?? 10,
        pointsPerPurchase: prefs.points_per_purchase ?? 1,
        tiers: {
          bronze: tiersPref.bronze ?? 1,
          silver: tiersPref.silver ?? 5,
          gold: tiersPref.gold ?? 10,
          diamond: tiersPref.diamond ?? 20,
        },
      },
    };
}

export const getCardSnapshot = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => snapSchema.parse(data))
  .handler(async ({ data }): Promise<CardSnapshot> => loadSnapshotByCardId(data.id));

export const getCardSnapshotByToken = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => tokenSchema.parse(data))
  .handler(async ({ data }): Promise<CardSnapshot> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("wallet_cards")
      .select("id")
      .eq("public_token", data.token)
      .maybeSingle();
    if (error || !row) throw new Error("Cartão não encontrado.");
    return loadSnapshotByCardId(row.id);
  });

const cardIdSchema = z.object({ cardId: z.string().uuid() });

export const listHistoryByCard = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => cardIdSchema.parse(d))
  .handler(async ({ data }): Promise<CardHistoryRow[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("point_transactions")
      .select("id, type, amount, note, created_at")
      .eq("card_id", data.cardId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Falha ao carregar histórico.");
    return (rows ?? []).map((r) => ({ id: r.id, type: r.type, amount: r.amount, note: r.note, createdAt: r.created_at }));
  });

export const listRewardsByCard = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => cardIdSchema.parse(d))
  .handler(async ({ data }): Promise<CardRewardRow[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: card } = await supabaseAdmin.from("wallet_cards").select("establishment_id").eq("id", data.cardId).maybeSingle();
    if (!card) return [];
    const { data: rows, error } = await supabaseAdmin
      .from("rewards")
      .select("id, name, description, image_url, cost_points, validity_days")
      .eq("establishment_id", card.establishment_id).eq("active", true)
      .order("cost_points", { ascending: true });
    if (error) throw new Error("Falha ao carregar prêmios.");
    return (rows ?? []).map((r) => ({
      id: r.id, name: r.name, description: r.description, imageUrl: r.image_url,
      costPoints: r.cost_points, validityDays: r.validity_days,
    }));
  });

export const listVisitsByCard = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => cardIdSchema.parse(d))
  .handler(async ({ data }): Promise<CardVisitRow[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("customer_visits")
      .select("id, created_at, note")
      .eq("card_id", data.cardId)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw new Error("Falha ao carregar visitas.");
    return (rows ?? []).map((r) => ({ id: r.id, createdAt: r.created_at, note: r.note ?? null }));
  });

export const listCampaignsByCard = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => cardIdSchema.parse(d))
  .handler(async ({ data }): Promise<CardCampaignRow[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: card } = await supabaseAdmin
      .from("wallet_cards").select("establishment_id").eq("id", data.cardId).maybeSingle();
    if (!card) return [];
    const { data: rows, error } = await supabaseAdmin
      .from("geofence_campaigns")
      .select("id, title, body, url")
      .eq("establishment_id", card.establishment_id)
      .eq("enabled", true)
      .order("updated_at", { ascending: false })
      .limit(10);
    if (error) return [];
    return (rows ?? []).map((r) => ({ id: r.id, title: r.title, body: r.body, url: r.url ?? null }));
  });

const ownerEnrollSchema = z.object({
  name: nameField,
  cpf: cpfField,
  email: emailField,
  phone: z.string().trim().max(40).optional().nullable().transform((v) => (v ? v : null)),
  birthDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").optional().nullable().transform((v) => (v ? v : null)),
  notes: z.string().trim().max(1000).optional().nullable().transform((v) => (v ? v : null)),
  enabled: z.boolean().optional().default(true),
});

export type OwnerEnrollResult = {
  cardId: string;
  customerCode: string;
  customerName: string;
};

export const enrollCustomerByOwner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => ownerEnrollSchema.parse(data))
  .handler(async ({ data, context }): Promise<OwnerEnrollResult> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: est, error: estErr } = await supabaseAdmin
      .from("establishments")
      .select("id")
      .eq("owner_id", userId)
      .maybeSingle();
    if (estErr) throw new Error("Falha ao localizar estabelecimento: " + estErr.message);
    if (!est) throw new Error("Crie o QR da loja antes de cadastrar clientes.");

    const { data: existing } = await supabaseAdmin
      .from("wallet_cards")
      .select("id")
      .eq("establishment_id", est.id)
      .eq("customer_cpf", data.cpf)
      .maybeSingle();

    let cardId: string;
    if (existing) {
      cardId = existing.id;
    } else {
      const { data: card, error: cardErr } = await supabaseAdmin
        .from("wallet_cards")
        .insert({
          establishment_id: est.id,
          customer_name: data.name,
          customer_cpf: data.cpf,
          customer_email: data.email,
          customer_phone: data.phone,
          customer_birth_date: data.birthDate,
          customer_notes: data.notes,
          points: 0,
          enabled: data.enabled ?? true,
        })
        .select("id").single();
      if (cardErr) throw new Error("Não foi possível criar o cartão: " + cardErr.message);
      cardId = card.id;
    }

    // Garante QR Code do cliente.
    const { data: existingQr } = await supabaseAdmin
      .from("qr_codes")
      .select("code")
      .eq("card_id", cardId)
      .eq("type", "CUSTOMER")
      .maybeSingle();

    let customerCode = existingQr?.code ?? "";
    if (!customerCode) {
      let attempt = 0;
      let lastErr: { message: string } | null = null;
      while (attempt < 5 && !customerCode) {
        const suffix = Math.random().toString(36).slice(2, 6);
        const code = "c-" + cardId.replace(/-/g, "").slice(0, 12) + "-" + suffix;
        const { error: qrErr } = await supabaseAdmin.from("qr_codes").insert({
          establishment_id: est.id,
          card_id: cardId,
          type: "CUSTOMER",
          code,
          enabled: true,
        });
        if (!qrErr) { customerCode = code; break; }
        lastErr = qrErr;
        attempt += 1;
      }
      if (!customerCode) throw new Error("Não foi possível gerar o QR Code do cliente: " + (lastErr?.message ?? "desconhecido"));
    }

    return { cardId, customerCode, customerName: data.name };
  });

const addPointsSchema = z.object({
  customerCode: z.string().min(2).max(120),
  amount: z.number().int().positive().max(100000),
  note: z.string().max(280).optional(),
});

export type AddPointsResult = {
  cardId: string;
  customerName: string;
  amount: number;
  totalPoints: number;
};

export type CustomerRow = {
  id: string;
  name: string;
  phone: string | null;
  cpf: string | null;
  email: string | null;
  points: number;
  visits: number;
  createdAt: string;
  enabled: boolean;
  tier: "Bronze" | "Prata" | "Ouro" | "Diamante";
  customerCode: string | null;
};

export const listMyCustomers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<CustomerRow[]> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: est } = await supabaseAdmin
      .from("establishments").select("id, preferences").eq("owner_id", userId).maybeSingle();
    if (!est) return [];

    const { data: cards, error } = await supabaseAdmin
      .from("wallet_cards")
      .select("id, customer_name, customer_phone, customer_cpf, customer_email, points, created_at, enabled")
      .eq("establishment_id", est.id)
      .order("created_at", { ascending: false });
    if (error) { console.error("[listMyCustomers]", error); throw new Error("Falha ao carregar clientes."); }

    const ids = (cards ?? []).map((c) => c.id);
    const visitsByCard = new Map<string, number>();
    const codesByCard = new Map<string, string>();
    if (ids.length) {
      const { data: vs } = await supabaseAdmin
        .from("customer_visits")
        .select("card_id")
        .in("card_id", ids);
      for (const v of vs ?? []) {
        visitsByCard.set(v.card_id, (visitsByCard.get(v.card_id) ?? 0) + 1);
      }
      const { data: qrs } = await supabaseAdmin
        .from("qr_codes")
        .select("card_id, code")
        .in("card_id", ids)
        .eq("type", "CUSTOMER");
      for (const q of qrs ?? []) {
        if (q.card_id) codesByCard.set(q.card_id, q.code);
      }
    }

    const prefs = ((est as unknown as { preferences?: { tiers?: { bronze?: number; silver?: number; gold?: number; diamond?: number } } }).preferences ?? {});

    return (cards ?? []).map((c) => ({
      id: c.id,
      name: c.customer_name,
      phone: c.customer_phone,
      cpf: c.customer_cpf,
      email: c.customer_email,
      points: c.points ?? 0,
      visits: visitsByCard.get(c.id) ?? 0,
      createdAt: c.created_at,
      enabled: c.enabled,
      tier: tierFromVisits(visitsByCard.get(c.id) ?? 0, prefs.tiers),
      customerCode: codesByCard.get(c.id) ?? null,
    }));
  });

export const addPointsByCustomerCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => addPointsSchema.parse(data))
  .handler(async ({ data, context }): Promise<AddPointsResult> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: est, error: estErr } = await supabaseAdmin
      .from("establishments").select("id").eq("owner_id", userId).maybeSingle();
    if (estErr || !est) throw new Error("Estabelecimento não encontrado.");

    // Aceita: LOOPIN:C:<uuid> (novo) ou c-... (legado por qr_codes.code)
    let cardId: string | null = null;
    const newMatch = data.customerCode.match(/^LOOPIN:C:([0-9a-f-]{36})$/i);
    if (newMatch) {
      cardId = newMatch[1];
    } else {
      const { data: qr } = await supabaseAdmin
        .from("qr_codes")
        .select("card_id, establishment_id, type, enabled")
        .eq("code", data.customerCode)
        .maybeSingle();
      if (!qr || qr.type !== "CUSTOMER" || !qr.enabled || !qr.card_id) throw new Error("QR Code do cliente inválido.");
      if (qr.establishment_id !== est.id) throw new Error("Este cartão pertence a outro estabelecimento.");
      cardId = qr.card_id;
    }

    const { data: card, error: cardErr } = await supabaseAdmin
      .from("wallet_cards")
      .select("id, customer_name, points, establishment_id")
      .eq("id", cardId!)
      .maybeSingle();
    if (cardErr || !card) throw new Error("Cartão não encontrado.");
    if (card.establishment_id !== est.id) throw new Error("Este cartão pertence a outro estabelecimento.");

    const { error: txErr } = await supabaseAdmin.from("point_transactions").insert({
      card_id: card.id,
      establishment_id: est.id,
      amount: data.amount,
      type: "EARN",
      note: data.note ?? null,
      created_by: userId,
    });
    if (txErr) throw new Error("Falha ao registrar pontos: " + txErr.message);

    // Visita é independente da movimentação de pontos (FID-002).
    // Registramos uma visita junto, mas em estrutura própria.
    await supabaseAdmin.from("customer_visits").insert({
      establishment_id: est.id,
      card_id: card.id,
      source: "POINTS_SCAN",
      note: data.note ?? null,
      created_by: userId,
    });

    const newTotal = (card.points ?? 0) + data.amount;
    const { error: updErr } = await supabaseAdmin
      .from("wallet_cards").update({ points: newTotal }).eq("id", card.id);
    if (updErr) throw new Error("Falha ao atualizar saldo: " + updErr.message);

    return { cardId: card.id, customerName: card.customer_name, amount: data.amount, totalPoints: newTotal };
  });

// =================== Detalhes / Edição / Exclusão ===========================

export type CustomerDetails = {
  id: string;
  name: string;
  cpf: string | null;
  email: string | null;
  phone: string | null;
  birthDate: string | null;
  notes: string | null;
  points: number;
  visits: number;
  lastVisitAt: string | null;
  createdAt: string;
  enabled: boolean;
  tier: "Bronze" | "Prata" | "Ouro" | "Diamante";
  customerCode: string | null;
  hasMovements: boolean;
};

// Categoria do cliente é calculada EXCLUSIVAMENTE pela quantidade de visitas
// registradas em customer_visits. Pontos servem apenas para resgate de prêmios
// e não influenciam o tier (regra oficial Loopin - FID/CORE).
function tierFromVisits(visits: number, tiers?: { bronze?: number; silver?: number; gold?: number; diamond?: number } | null): CustomerDetails["tier"] {
  const t = tiers ?? {};
  const diamond = Number(t.diamond ?? 20);
  const gold = Number(t.gold ?? 10);
  const silver = Number(t.silver ?? 5);
  if (visits >= diamond) return "Diamante";
  if (visits >= gold) return "Ouro";
  if (visits >= silver) return "Prata";
  return "Bronze";
}

const customerIdSchema = z.object({ cardId: z.string().uuid() });

export const getCustomerDetails = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => customerIdSchema.parse(d))
  .handler(async ({ data, context }): Promise<CustomerDetails> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id, preferences").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");

    const { data: card, error } = await supabaseAdmin
      .from("wallet_cards")
      .select("id, customer_name, customer_cpf, customer_email, customer_phone, customer_birth_date, customer_notes, points, enabled, created_at, establishment_id")
      .eq("id", data.cardId).maybeSingle();
    if (error || !card) throw new Error("Cliente não encontrado.");
    if (card.establishment_id !== est.id) throw new Error("Cliente pertence a outro estabelecimento.");

    const { data: vRows } = await supabaseAdmin
      .from("customer_visits").select("created_at").eq("card_id", card.id)
      .order("created_at", { ascending: false });
    const visits = vRows?.length ?? 0;
    const lastVisitAt = vRows?.[0]?.created_at ?? null;

    const { count: txCount } = await supabaseAdmin
      .from("point_transactions").select("id", { count: "exact", head: true }).eq("card_id", card.id);

    const { count: redemptionCount } = await supabaseAdmin
      .from("voucher_redemptions").select("id", { count: "exact", head: true }).eq("card_id", card.id);

    const hasMovements = (txCount ?? 0) > 0 || (redemptionCount ?? 0) > 0 || visits > 0;

    const { data: qr } = await supabaseAdmin
      .from("qr_codes").select("code").eq("card_id", card.id).eq("type", "CUSTOMER").maybeSingle();

    const prefs = (est.preferences ?? {}) as { tiers?: { bronze?: number; silver?: number; gold?: number; diamond?: number } };

    return {
      id: card.id,
      name: card.customer_name,
      cpf: card.customer_cpf,
      email: card.customer_email,
      phone: card.customer_phone,
      birthDate: (card as unknown as { customer_birth_date: string | null }).customer_birth_date ?? null,
      notes: (card as unknown as { customer_notes: string | null }).customer_notes ?? null,
      points: card.points ?? 0,
      visits,
      lastVisitAt,
      createdAt: card.created_at,
      enabled: card.enabled,
      tier: tierFromVisits(visits, prefs.tiers),
      customerCode: qr?.code ?? null,
      hasMovements,
    };
  });

const updateCustomerSchema = z.object({
  cardId: z.string().uuid(),
  name: nameField,
  cpf: cpfField,
  email: emailField,
  phone: z.string().trim().max(40).optional().nullable().transform((v) => (v ? v : null)),
  birthDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").optional().nullable().transform((v) => (v ? v : null)),
  notes: z.string().trim().max(1000).optional().nullable().transform((v) => (v ? v : null)),
  enabled: z.boolean().optional(),
});

export const updateCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => updateCustomerSchema.parse(d))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");

    const { data: card } = await supabaseAdmin
      .from("wallet_cards").select("id, establishment_id").eq("id", data.cardId).maybeSingle();
    if (!card || card.establishment_id !== est.id) throw new Error("Cliente não encontrado.");

    const { error } = await supabaseAdmin.from("wallet_cards").update({
      customer_name: data.name,
      customer_cpf: data.cpf,
      customer_email: data.email,
      customer_phone: data.phone,
      customer_birth_date: data.birthDate,
      customer_notes: data.notes,
      ...(typeof data.enabled === "boolean" ? { enabled: data.enabled } : {}),
    }).eq("id", card.id);
    if (error) throw new Error("Falha ao atualizar cliente: " + error.message);
    return { ok: true };
  });

// =================== Ações rápidas (CRM-002) ================================

const quickPointsSchema = z.object({
  cardId: z.string().uuid(),
  amount: z.number().int().positive().max(100000),
  note: z.string().max(280).optional(),
});

export const addPointsToCard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => quickPointsSchema.parse(d))
  .handler(async ({ data, context }): Promise<{ totalPoints: number }> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");
    const { data: card } = await supabaseAdmin
      .from("wallet_cards").select("id, points, establishment_id").eq("id", data.cardId).maybeSingle();
    if (!card || card.establishment_id !== est.id) throw new Error("Cliente não encontrado.");
    const { error: txErr } = await supabaseAdmin.from("point_transactions").insert({
      card_id: card.id, establishment_id: est.id,
      amount: data.amount, type: "EARN", note: data.note ?? null, created_by: userId,
    });
    if (txErr) throw new Error("Falha ao registrar pontos: " + txErr.message);
    await supabaseAdmin.from("customer_visits").insert({
      establishment_id: est.id, card_id: card.id,
      source: "POINTS_QUICK", note: data.note ?? null, created_by: userId,
    });
    const total = (card.points ?? 0) + data.amount;
    const { error: updErr } = await supabaseAdmin.from("wallet_cards").update({ points: total }).eq("id", card.id);
    if (updErr) throw new Error("Falha ao atualizar saldo: " + updErr.message);
    return { totalPoints: total };
  });

const visitSchema = z.object({
  cardId: z.string().uuid(),
  note: z.string().max(280).optional(),
});

export const registerVisit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => visitSchema.parse(d))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");
    const { data: card } = await supabaseAdmin
      .from("wallet_cards").select("id, establishment_id").eq("id", data.cardId).maybeSingle();
    if (!card || card.establishment_id !== est.id) throw new Error("Cliente não encontrado.");
    const { error } = await supabaseAdmin.from("customer_visits").insert({
      establishment_id: est.id, card_id: card.id,
      source: "MANUAL", note: data.note ?? null, created_by: userId,
    });
    if (error) throw new Error("Falha ao registrar visita: " + error.message);
    return { ok: true };
  });

const toggleSchema = z.object({ cardId: z.string().uuid(), enabled: z.boolean() });

export const setCustomerEnabled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => toggleSchema.parse(d))
  .handler(async ({ data, context }): Promise<{ ok: true; enabled: boolean }> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");
    const { data: card } = await supabaseAdmin
      .from("wallet_cards").select("id, establishment_id").eq("id", data.cardId).maybeSingle();
    if (!card || card.establishment_id !== est.id) throw new Error("Cliente não encontrado.");
    const { error } = await supabaseAdmin.from("wallet_cards").update({ enabled: data.enabled }).eq("id", card.id);
    if (error) throw new Error("Falha ao atualizar status: " + error.message);
    return { ok: true, enabled: data.enabled };
  });

export const deleteCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => customerIdSchema.parse(d))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");
    const { data: card } = await supabaseAdmin
      .from("wallet_cards").select("id, establishment_id").eq("id", data.cardId).maybeSingle();
    if (!card || card.establishment_id !== est.id) throw new Error("Cliente não encontrado.");

    const { count: txCount } = await supabaseAdmin
      .from("point_transactions").select("id", { count: "exact", head: true }).eq("card_id", card.id);
    const { count: rdCount } = await supabaseAdmin
      .from("voucher_redemptions").select("id", { count: "exact", head: true }).eq("card_id", card.id);
    const { count: vsCount } = await supabaseAdmin
      .from("customer_visits").select("id", { count: "exact", head: true }).eq("card_id", card.id);
    if ((txCount ?? 0) > 0 || (rdCount ?? 0) > 0 || (vsCount ?? 0) > 0) {
      throw new Error("Cliente possui movimentações. Desative-o em vez de excluir.");
    }

    // Remove QR codes vinculados e depois o cartão.
    await supabaseAdmin.from("qr_codes").delete().eq("card_id", card.id);
    const { error } = await supabaseAdmin.from("wallet_cards").delete().eq("id", card.id);
    if (error) throw new Error("Falha ao excluir cliente: " + error.message);
    return { ok: true };
  });

// =================== Central de Atendimento ================================

const resolveCodeSchema = z.object({ customerCode: z.string().min(2).max(120) });

export const resolveCustomerByCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => resolveCodeSchema.parse(d))
  .handler(async ({ data, context }): Promise<CustomerDetails> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id, preferences").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");

    let cardId: string | null = null;
    const m = data.customerCode.match(/^LOOPIN:C:([0-9a-f-]{36})$/i);
    if (m) {
      cardId = m[1];
    } else {
      const { data: qr } = await supabaseAdmin
        .from("qr_codes")
        .select("card_id, establishment_id, type, enabled")
        .eq("code", data.customerCode).maybeSingle();
      if (!qr || qr.type !== "CUSTOMER" || !qr.enabled || !qr.card_id) {
        throw new Error("QR Code do cliente inválido.");
      }
      if (qr.establishment_id !== est.id) throw new Error("Cliente pertence a outro estabelecimento.");
      cardId = qr.card_id;
    }

    const { data: card, error } = await supabaseAdmin
      .from("wallet_cards")
      .select("id, customer_name, customer_cpf, customer_email, customer_phone, customer_birth_date, customer_notes, points, enabled, created_at, establishment_id")
      .eq("id", cardId!).maybeSingle();
    if (error || !card) throw new Error("Cliente não encontrado.");
    if (card.establishment_id !== est.id) throw new Error("Cliente pertence a outro estabelecimento.");

    const { data: vRows } = await supabaseAdmin
      .from("customer_visits").select("created_at").eq("card_id", card.id)
      .order("created_at", { ascending: false });
    const visits = vRows?.length ?? 0;
    const lastVisitAt = vRows?.[0]?.created_at ?? null;

    const { data: qr } = await supabaseAdmin
      .from("qr_codes").select("code").eq("card_id", card.id).eq("type", "CUSTOMER").maybeSingle();

    const prefs = (est.preferences ?? {}) as { tiers?: { bronze?: number; silver?: number; gold?: number; diamond?: number } };
    return {
      id: card.id,
      name: card.customer_name,
      cpf: card.customer_cpf,
      email: card.customer_email,
      phone: card.customer_phone,
      birthDate: (card as unknown as { customer_birth_date: string | null }).customer_birth_date ?? null,
      notes: (card as unknown as { customer_notes: string | null }).customer_notes ?? null,
      points: card.points ?? 0,
      visits,
      lastVisitAt,
      createdAt: card.created_at,
      enabled: card.enabled,
      tier: tierFromVisits(visits, prefs.tiers),
      customerCode: qr?.code ?? null,
      hasMovements: visits > 0,
    };
  });

const attendanceRedeemSchema = z.object({ cardId: z.string().uuid(), rewardId: z.string().uuid() });

export const redeemRewardByOwner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => attendanceRedeemSchema.parse(d))
  .handler(async ({ data, context }): Promise<{ ok: true; voucherId: string; rewardName: string; remainingPoints: number }> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments")
      .select("id").eq("owner_id", userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");

    const [{ data: card }, { data: reward }] = await Promise.all([
      supabaseAdmin.from("wallet_cards").select("id, establishment_id, points, customer_name").eq("id", data.cardId).maybeSingle(),
      supabaseAdmin.from("rewards").select("id, establishment_id, name, cost_points, validity_days, active").eq("id", data.rewardId).maybeSingle(),
    ]);
    if (!card || card.establishment_id !== est.id) throw new Error("Cliente não encontrado.");
    if (!reward || !reward.active || reward.establishment_id !== est.id) throw new Error("Prêmio indisponível.");
    if ((card.points ?? 0) < reward.cost_points) throw new Error("Pontos insuficientes.");

    const newBalance = (card.points ?? 0) - reward.cost_points;
    const { data: upd, error: updErr } = await supabaseAdmin
      .from("wallet_cards").update({ points: newBalance })
      .eq("id", card.id).gte("points", reward.cost_points).select("id").maybeSingle();
    if (updErr || !upd) throw new Error("Falha ao debitar pontos.");

    const expiresAt = new Date(Date.now() + reward.validity_days * 24 * 3600 * 1000).toISOString();
    const { data: voucher, error: vErr } = await supabaseAdmin.from("vouchers").insert({
      establishment_id: est.id, card_id: card.id, reward_id: reward.id,
      reward_name_snapshot: reward.name, cost_points: reward.cost_points, expires_at: expiresAt,
    }).select("id").single();
    if (vErr) {
      await supabaseAdmin.from("wallet_cards").update({ points: card.points }).eq("id", card.id);
      throw new Error("Falha ao emitir voucher: " + vErr.message);
    }

    await supabaseAdmin.from("point_transactions").insert({
      card_id: card.id, establishment_id: est.id,
      amount: reward.cost_points, type: "REDEEM",
      note: "Resgate: " + reward.name, created_by: userId,
    });

    return { ok: true, voucherId: voucher.id, rewardName: reward.name, remainingPoints: newBalance };
  });