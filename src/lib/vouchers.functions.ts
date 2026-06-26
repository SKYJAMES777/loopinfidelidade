import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type VoucherRow = {
  id: string;
  token: string;
  rewardName: string;
  costPoints: number;
  status: "AVAILABLE" | "USED" | "EXPIRED" | "CANCELED";
  issuedAt: string;
  expiresAt: string;
  usedAt: string | null;
};

// ====== Resgate (cliente troca pontos por voucher) =========================
const redeemSchema = z.object({
  cardId: z.string().uuid(),
  rewardId: z.string().uuid(),
});

export const redeemReward = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => redeemSchema.parse(d))
  .handler(async ({ data }): Promise<VoucherRow> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Carrega cartão e recompensa em paralelo
    const [{ data: card, error: cardErr }, { data: reward, error: rewErr }] = await Promise.all([
      supabaseAdmin.from("wallet_cards").select("id, establishment_id, points, customer_name").eq("id", data.cardId).maybeSingle(),
      supabaseAdmin.from("rewards").select("id, establishment_id, name, cost_points, validity_days, active").eq("id", data.rewardId).maybeSingle(),
    ]);
    if (cardErr || !card) throw new Error("Cartão não encontrado.");
    if (rewErr || !reward) throw new Error("Prêmio não encontrado.");
    if (!reward.active) throw new Error("Este prêmio não está disponível.");
    if (reward.establishment_id !== card.establishment_id) throw new Error("Prêmio inválido para este cartão.");
    if ((card.points ?? 0) < reward.cost_points) throw new Error("Pontos insuficientes para resgatar.");

    // Débito otimista (re-checagem com condição WHERE points >= cost)
    const newBalance = (card.points ?? 0) - reward.cost_points;
    const { data: upd, error: updErr } = await supabaseAdmin
      .from("wallet_cards").update({ points: newBalance })
      .eq("id", card.id).gte("points", reward.cost_points).select("id").maybeSingle();
    if (updErr || !upd) throw new Error("Não foi possível debitar os pontos. Tente novamente.");

    const expiresAt = new Date(Date.now() + reward.validity_days * 24 * 3600 * 1000).toISOString();
    const { data: voucher, error: vErr } = await supabaseAdmin.from("vouchers").insert({
      establishment_id: card.establishment_id,
      card_id: card.id,
      reward_id: reward.id,
      reward_name_snapshot: reward.name,
      cost_points: reward.cost_points,
      expires_at: expiresAt,
    }).select("id, token, reward_name_snapshot, cost_points, status, issued_at, expires_at, used_at").single();
    if (vErr) {
      // rollback do débito
      await supabaseAdmin.from("wallet_cards").update({ points: card.points }).eq("id", card.id);
      throw new Error("Falha ao emitir voucher: " + vErr.message);
    }

    // log transacional de débito
    await supabaseAdmin.from("point_transactions").insert({
      card_id: card.id, establishment_id: card.establishment_id,
      amount: reward.cost_points, type: "REDEEM",
      note: "Resgate: " + reward.name,
    });

    return {
      id: voucher.id, token: voucher.token, rewardName: voucher.reward_name_snapshot,
      costPoints: voucher.cost_points, status: voucher.status as VoucherRow["status"],
      issuedAt: voucher.issued_at, expiresAt: voucher.expires_at, usedAt: voucher.used_at,
    };
  });

// ====== Listagem de vouchers do cartão (público p/ landing) ================
const listSchema = z.object({ cardId: z.string().uuid() });
export const listVouchersByCard = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => listSchema.parse(d))
  .handler(async ({ data }): Promise<VoucherRow[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // marca expirados em background
    await supabaseAdmin.from("vouchers").update({ status: "EXPIRED" })
      .eq("card_id", data.cardId).eq("status", "AVAILABLE").lt("expires_at", new Date().toISOString());
    const { data: rows, error } = await supabaseAdmin
      .from("vouchers")
      .select("id, token, reward_name_snapshot, cost_points, status, issued_at, expires_at, used_at")
      .eq("card_id", data.cardId)
      .order("issued_at", { ascending: false });
    if (error) throw new Error("Falha ao listar vouchers.");
    return (rows ?? []).map((v) => ({
      id: v.id, token: v.token, rewardName: v.reward_name_snapshot,
      costPoints: v.cost_points, status: v.status as VoucherRow["status"],
      issuedAt: v.issued_at, expiresAt: v.expires_at, usedAt: v.used_at,
    }));
  });

// ====== Validação no caixa (estabelecimento) ===============================
const tokenSchema = z.object({ token: z.string().min(8).max(120) });

function parseToken(raw: string): string {
  const m = raw.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  if (!m) throw new Error("Token de voucher inválido.");
  return m[1].toLowerCase();
}

export type VoucherCheck = {
  ok: boolean;
  reason?: string;
  voucher?: {
    id: string; rewardName: string; costPoints: number; customerName: string;
    expiresAt: string; status: VoucherRow["status"];
  };
};

export const validateVoucher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => tokenSchema.parse(d))
  .handler(async ({ data, context }): Promise<VoucherCheck> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const token = parseToken(data.token);
    const { data: est } = await supabaseAdmin.from("establishments").select("id").eq("owner_id", context.userId).maybeSingle();
    if (!est) return { ok: false, reason: "Estabelecimento não encontrado." };

    const { data: v } = await supabaseAdmin.from("vouchers")
      .select("id, establishment_id, status, expires_at, cost_points, reward_name_snapshot, wallet_cards(customer_name)")
      .eq("token", token).maybeSingle();
    if (!v) return { ok: false, reason: "Voucher não encontrado." };
    if (v.establishment_id !== est.id) return { ok: false, reason: "Voucher de outro estabelecimento." };
    if (v.status === "USED") return { ok: false, reason: "Voucher já utilizado." };
    if (v.status === "EXPIRED" || new Date(v.expires_at) < new Date()) return { ok: false, reason: "Voucher expirado." };
    if (v.status === "CANCELED") return { ok: false, reason: "Voucher cancelado." };
    const customerName = (v as unknown as { wallet_cards?: { customer_name: string } }).wallet_cards?.customer_name ?? "—";
    return {
      ok: true,
      voucher: {
        id: v.id, rewardName: v.reward_name_snapshot, costPoints: v.cost_points,
        customerName, expiresAt: v.expires_at, status: v.status as VoucherRow["status"],
      },
    };
  });

const consumeSchema = z.object({ voucherId: z.string().uuid() });
export const consumeVoucher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => consumeSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments").select("id").eq("owner_id", context.userId).maybeSingle();
    if (!est) throw new Error("Estabelecimento não encontrado.");

    // Atualização condicional: status must still be AVAILABLE e não expirado.
    const now = new Date().toISOString();
    const { data: upd, error } = await supabaseAdmin.from("vouchers")
      .update({ status: "USED", used_at: now, used_by: context.userId })
      .eq("id", data.voucherId).eq("establishment_id", est.id)
      .eq("status", "AVAILABLE").gt("expires_at", now)
      .select("id, card_id, establishment_id").maybeSingle();
    if (error || !upd) throw new Error("Voucher não pôde ser validado (já usado, expirado ou inexistente).");

    await supabaseAdmin.from("voucher_redemptions").insert({
      voucher_id: upd.id, establishment_id: upd.establishment_id, card_id: upd.card_id, redeemed_by: context.userId,
    });
    return { ok: true };
  });