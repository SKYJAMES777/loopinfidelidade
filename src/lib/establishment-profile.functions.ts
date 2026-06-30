import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type LoyaltyTiers = {
  bronze: number;
  silver: number;
  gold: number;
  diamond: number;
};

export type EstablishmentPreferences = {
  program_name: string;
  currency_name: string;
  points_per_visit: number;
  points_per_purchase: number;
  tiers: LoyaltyTiers;
  language: string;
  theme: string;
};

export type SystemNotifications = {
  platform: boolean;
  updates: boolean;
  admin_alerts: boolean;
};

export type SystemPreferences = {
  timezone: string;
  date_format: string;
  time_format: string;
  notifications: SystemNotifications;
};

export const DEFAULT_SYSTEM_PREFERENCES: SystemPreferences = {
  timezone: "America/Sao_Paulo",
  date_format: "DD/MM/YYYY",
  time_format: "24h",
  notifications: { platform: true, updates: true, admin_alerts: true },
};

export type WalletTemplate = "modern" | "minimal" | "dark" | "light";

export type WalletDesign = {
  template: WalletTemplate;
  primary: string;
  secondary: string;
  logo_url: string | null;
};

export const DEFAULT_WALLET_DESIGN: WalletDesign = {
  template: "modern",
  primary: "#6366f1",
  secondary: "#ec4899",
  logo_url: null,
};

function normalizeWalletDesign(raw: unknown): WalletDesign {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const tpl = p.template;
  const template: WalletTemplate =
    tpl === "minimal" || tpl === "dark" || tpl === "light" || tpl === "modern"
      ? tpl
      : DEFAULT_WALLET_DESIGN.template;
  const hex = (v: unknown, fb: string) =>
    typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fb;
  return {
    template,
    primary: hex(p.primary, DEFAULT_WALLET_DESIGN.primary),
    secondary: hex(p.secondary, DEFAULT_WALLET_DESIGN.secondary),
    logo_url: typeof p.logo_url === "string" && p.logo_url.length > 0 ? p.logo_url : null,
  };
}

function normalizeSystemPreferences(raw: unknown): SystemPreferences {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const n = (p.notifications && typeof p.notifications === "object" ? p.notifications : {}) as Record<string, unknown>;
  return {
    timezone: typeof p.timezone === "string" ? p.timezone : DEFAULT_SYSTEM_PREFERENCES.timezone,
    date_format: typeof p.date_format === "string" ? p.date_format : DEFAULT_SYSTEM_PREFERENCES.date_format,
    time_format: typeof p.time_format === "string" ? p.time_format : DEFAULT_SYSTEM_PREFERENCES.time_format,
    notifications: {
      platform: n.platform !== false,
      updates: n.updates !== false,
      admin_alerts: n.admin_alerts !== false,
    },
  };
}

export const DEFAULT_PREFERENCES: EstablishmentPreferences = {
  program_name: "Programa Fidelidade",
  currency_name: "Pontos",
  points_per_visit: 10,
  points_per_purchase: 1,
  tiers: { bronze: 1, silver: 5, gold: 10, diamond: 20 },
  language: "pt-BR",
  theme: "dark",
};

export type MyEstablishment = {
  id: string;
  name: string;
  fantasy_name: string | null;
  legal_name: string | null;
  cnpj: string | null;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  logo_url: string | null;
  address: string | null;
  address_number: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  cep: string | null;
  business_hours: string | null;
  business_days: string[] | null;
  formatted_address: string | null;
  latitude: number | null;
  longitude: number | null;
  place_id: string | null;
  preferences: EstablishmentPreferences;
};

const SELECT_COLS =
  "id, name, fantasy_name, legal_name, cnpj, whatsapp, phone, email, logo_url, address, address_number, neighborhood, city, state, cep, business_hours, business_days, formatted_address, latitude, longitude, place_id, preferences";

function normalizePreferences(raw: unknown): EstablishmentPreferences {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const t = (p.tiers && typeof p.tiers === "object" ? p.tiers : {}) as Record<string, unknown>;
  return {
    program_name: typeof p.program_name === "string" ? p.program_name : DEFAULT_PREFERENCES.program_name,
    currency_name: typeof p.currency_name === "string" ? p.currency_name : DEFAULT_PREFERENCES.currency_name,
    points_per_visit: Number(p.points_per_visit ?? DEFAULT_PREFERENCES.points_per_visit) || 0,
    points_per_purchase: Number(p.points_per_purchase ?? DEFAULT_PREFERENCES.points_per_purchase) || 0,
    tiers: {
      bronze: Number(t.bronze ?? DEFAULT_PREFERENCES.tiers.bronze) || 0,
      silver: Number(t.silver ?? DEFAULT_PREFERENCES.tiers.silver) || 0,
      gold: Number(t.gold ?? DEFAULT_PREFERENCES.tiers.gold) || 0,
      diamond: Number(t.diamond ?? DEFAULT_PREFERENCES.tiers.diamond) || 0,
    },
    language: typeof p.language === "string" ? p.language : DEFAULT_PREFERENCES.language,
    theme: typeof p.theme === "string" ? p.theme : DEFAULT_PREFERENCES.theme,
  };
}

function shape(row: Record<string, unknown> | null): MyEstablishment | null {
  if (!row) return null;
  return { ...(row as MyEstablishment), preferences: normalizePreferences(row.preferences) };
}

export const getMyEstablishment = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MyEstablishment | null> => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("establishments")
      .select(SELECT_COLS)
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return shape(data as Record<string, unknown> | null);
  });

export const upsertMyEstablishment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        name: z.string().min(1).max(200),
        fantasy_name: z.string().max(200).optional().nullable(),
        legal_name: z.string().max(200).optional().nullable(),
        cnpj: z.string().max(32).optional().nullable(),
        whatsapp: z.string().max(40).optional().nullable(),
        phone: z.string().max(40).optional().nullable(),
        email: z.string().email().max(200).optional().nullable().or(z.literal("")),
        logo_url: z.string().max(1000).optional().nullable(),
        address: z.string().min(3).max(500).optional().nullable(),
        address_number: z.string().max(20).optional().nullable(),
        neighborhood: z.string().max(120).optional().nullable(),
        city: z.string().max(120).optional().nullable(),
        state: z.string().max(60).optional().nullable(),
        cep: z.string().max(20).optional().nullable(),
        business_hours: z.string().max(200).optional().nullable(),
        business_days: z.array(z.string().max(20)).max(7).optional().nullable(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }): Promise<MyEstablishment> => {
    const { supabase, userId } = context;

    let geo: {
      formatted_address: string | null;
      latitude: number | null;
      longitude: number | null;
      place_id: string | null;
    } = {
      formatted_address: null,
      latitude: null,
      longitude: null,
      place_id: null,
    };

    const fullAddress = [
      [data.address, data.address_number].filter(Boolean).join(", "),
      data.neighborhood,
      data.city,
      data.state,
      data.cep,
    ].filter(Boolean).join(" - ");

    if (fullAddress && fullAddress.length > 2) {
      const { geocodeAddress } = await import("./maps.functions");
      try {
        const g = await geocodeAddress({ data: { address: fullAddress } });
        geo = g;
      } catch (e) {
        console.error("geocode failure", e);
        // Geocoding failure shouldn't block saving the profile data
        geo = { formatted_address: null, latitude: null, longitude: null, place_id: null };
      }
    }

    const { data: existing } = await supabase
      .from("establishments")
      .select("id")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();

    const payload = {
      owner_id: userId,
      name: data.name,
      fantasy_name: data.fantasy_name ?? null,
      legal_name: data.legal_name ?? null,
      cnpj: data.cnpj ?? null,
      whatsapp: data.whatsapp ?? null,
      phone: data.phone ?? null,
      email: data.email ? data.email : null,
      logo_url: data.logo_url ?? null,
      address: data.address ?? null,
      address_number: data.address_number ?? null,
      neighborhood: data.neighborhood ?? null,
      city: data.city ?? null,
      state: data.state ?? null,
      cep: data.cep ?? null,
      business_hours: data.business_hours ?? null,
      business_days: data.business_days ?? null,
      formatted_address: geo.formatted_address,
      latitude: geo.latitude,
      longitude: geo.longitude,
      place_id: geo.place_id,
    };

    if (existing) {
      const { data: row, error } = await supabase
        .from("establishments")
        .update(payload)
        .eq("id", existing.id)
        .select(SELECT_COLS)
        .single();
      if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
      return shape(row as Record<string, unknown>)!;
    }

    const { data: row, error } = await supabase
      .from("establishments")
      .insert(payload)
      .select(SELECT_COLS)
      .single();
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return shape(row as Record<string, unknown>)!;
  });

export const updateMyPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        program_name: z.string().min(1).max(120),
        currency_name: z.string().min(1).max(60),
        points_per_visit: z.number().int().min(0).max(100000),
        points_per_purchase: z.number().min(0).max(100000),
        tiers: z.object({
          bronze: z.number().int().min(0).max(100000),
          silver: z.number().int().min(0).max(100000),
          gold: z.number().int().min(0).max(100000),
          diamond: z.number().int().min(0).max(100000),
        }),
        language: z.string().min(2).max(10),
        theme: z.string().min(2).max(20),
      })
      .parse(input),
  )
  .handler(async ({ data, context }): Promise<EstablishmentPreferences> => {
    const { supabase, userId } = context;
    const { data: existing } = await supabase
      .from("establishments")
      .select("id")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();
    if (!existing) throw new Error("Cadastre seu estabelecimento antes de salvar preferências.");
    const { error } = await supabase
      .from("establishments")
      .update({ preferences: data })
      .eq("id", existing.id);
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return data;
  });

export const getMySystemPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<SystemPreferences> => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("establishments")
      .select("system_preferences")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return normalizeSystemPreferences((data as { system_preferences?: unknown } | null)?.system_preferences);
  });

export const updateMySystemPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        timezone: z.string().min(1).max(80),
        date_format: z.enum(["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]),
        time_format: z.enum(["24h", "12h"]),
        notifications: z.object({
          platform: z.boolean(),
          updates: z.boolean(),
          admin_alerts: z.boolean(),
        }),
      })
      .parse(input),
  )
  .handler(async ({ data, context }): Promise<SystemPreferences> => {
    const { supabase, userId } = context;
    const { data: existing } = await supabase
      .from("establishments")
      .select("id")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();
    if (!existing) throw new Error("Cadastre seu estabelecimento antes de salvar preferências.");
    const { error } = await supabase
      .from("establishments")
      .update({ system_preferences: data })
      .eq("id", existing.id);
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return data;
  });

export const getMyWalletDesign = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<WalletDesign> => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("establishments")
      .select("wallet_design, logo_url")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    const row = (data ?? {}) as { wallet_design?: unknown; logo_url?: string | null };
    const design = normalizeWalletDesign(row.wallet_design);
    if (!design.logo_url && row.logo_url) design.logo_url = row.logo_url;
    return design;
  });

export const updateMyWalletDesign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        template: z.enum(["modern", "minimal", "dark", "light"]),
        primary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        secondary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        logo_url: z.string().max(2000).nullable().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }): Promise<WalletDesign> => {
    const { supabase, userId } = context;
    const { data: existing } = await supabase
      .from("establishments")
      .select("id")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();
    if (!existing) throw new Error("Cadastre seu estabelecimento antes de personalizar o cartão.");
    const payload: WalletDesign = {
      template: data.template,
      primary: data.primary,
      secondary: data.secondary,
      logo_url: data.logo_url ?? null,
    };
    const { error } = await supabase
      .from("establishments")
      .update({ wallet_design: payload })
      .eq("id", existing.id);
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return payload;
  });