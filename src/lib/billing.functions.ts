import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

export type Plan = {
  id: string;
  name: string;
  card_limit: number;
  price_cents: number;
  sort_order: number;
};

export type Subscription = {
  id: string;
  plan_id: string;
  status: "trial" | "active" | "past_due" | "canceled";
  payment_method: string | null;
  current_period_start: string;
  current_period_end: string;
  canceled_at: string | null;
  whatsapp_addon: boolean;
  trial_ends_at: string | null;
  plan: Plan | null;
};

export type Invoice = {
  id: string;
  plan_id: string | null;
  amount_cents: number;
  status: "paid" | "pending" | "failed";
  payment_method: "pix_auto" | "card" | string;
  paid_at: string | null;
  created_at: string;
  whatsapp_addon?: boolean;
};

const PAYMENT_METHODS = ["card", "pix_auto"] as const;

// Add-on CRM WhatsApp — preço fixo mensal (R$ 49,90)
export const WHATSAPP_ADDON_CENTS = 4990;
export const TRIAL_DAYS = 7;

export type SubscriptionStatus = "trial" | "active" | "pending" | "suspended" | "cancelled";
export const ALLOWED_ACCESS_STATUSES: SubscriptionStatus[] = ["trial", "active"];
export const BLOCKED_ACCESS_STATUSES: SubscriptionStatus[] = ["pending", "suspended", "cancelled"];

/* ------------------------------------------------------------------ */
/* Status leve da assinatura — usado pelo AuthGuard do estabelecimento */
/* ------------------------------------------------------------------ */
export const getMySubscriptionStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ status: SubscriptionStatus | null; trial_ends_at: string | null }> => {
    const { data, error } = await context.supabase
      .from("subscriptions")
      .select("status, trial_ends_at")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) {
      console.error("[billing] getMySubscriptionStatus", error);
      return { status: null, trial_ends_at: null };
    }
    if (!data) return { status: null, trial_ends_at: null };
    return {
      status: (data as { status: SubscriptionStatus }).status,
      trial_ends_at: (data as { trial_ends_at: string | null }).trial_ends_at,
    };
  });

function publicClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

/* ------------------------------------------------------------------ */
/* Public: lista de planos                                            */
/* ------------------------------------------------------------------ */
export const listPlans = createServerFn({ method: "GET" }).handler(async (): Promise<Plan[]> => {
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("plans")
    .select("id, name, card_limit, price_cents, sort_order")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("[billing] listPlans", error);
    throw new Error("Não foi possível carregar os planos.");
  }
  return data ?? [];
});

/* ------------------------------------------------------------------ */
/* Estabelecimento: assinatura atual                                  */
/* ------------------------------------------------------------------ */
export const getMySubscription = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Subscription | null> => {
    const { data, error } = await context.supabase
      .from("subscriptions")
      .select("id, plan_id, status, payment_method, current_period_start, current_period_end, canceled_at, whatsapp_addon, trial_ends_at, plan:plans(id, name, card_limit, price_cents, sort_order)")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) {
      console.error("[billing] getMySubscription", error);
      throw new Error("Não foi possível carregar sua assinatura.");
    }
    return (data as unknown as Subscription) ?? null;
  });

/* ------------------------------------------------------------------ */
/* Estabelecimento: histórico de faturas                              */
/* ------------------------------------------------------------------ */
export const listMyInvoices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Invoice[]> => {
    const { data, error } = await context.supabase
      .from("invoices")
      .select("id, plan_id, amount_cents, status, payment_method, paid_at, created_at, whatsapp_addon")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[billing] listMyInvoices", error);
      throw new Error("Não foi possível carregar o histórico.");
    }
    return (data as Invoice[]) ?? [];
  });

/* ------------------------------------------------------------------ */
/* Checkout mock: cria/atualiza assinatura + fatura paga              */
/* ------------------------------------------------------------------ */
const checkoutSchema = z.object({
  plan_id: z.string().min(1).max(40),
  payment_method: z.enum(PAYMENT_METHODS),
  whatsapp_addon: z.boolean().optional().default(false),
});

export const subscribeToPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => checkoutSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: plan, error: planErr } = await supabase
      .from("plans")
      .select("id, name, price_cents")
      .eq("id", data.plan_id)
      .eq("active", true)
      .maybeSingle();
    if (planErr || !plan) {
      throw new Error("Plano inválido.");
    }

    const now = new Date();
    // Existing subs: skip trial. New subs: 7-day grátis.
    const { data: existing } = await supabaseAdmin
      .from("subscriptions")
      .select("id, trial_ends_at")
      .eq("user_id", userId)
      .maybeSingle();

    const isNew = !existing;
    const trialEnds = isNew ? new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000) : null;
    const periodStart = now;
    const periodEnd = isNew
      ? new Date(trialEnds!.getTime() + 30 * 24 * 60 * 60 * 1000)
      : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const status: "trial" | "active" = isNew ? "trial" : "active";
    const totalCents = plan.price_cents + (data.whatsapp_addon ? WHATSAPP_ADDON_CENTS : 0);

    let subscriptionId: string;
    if (existing) {
      const { data: updated, error: updErr } = await supabaseAdmin
        .from("subscriptions")
        .update({
          plan_id: plan.id,
          status: "active",
          payment_method: data.payment_method,
          whatsapp_addon: data.whatsapp_addon,
          current_period_start: periodStart.toISOString(),
          current_period_end: periodEnd.toISOString(),
          canceled_at: null,
        })
        .eq("id", existing.id)
        .select("id")
        .single();
      if (updErr || !updated) throw new Error("Falha ao atualizar assinatura.");
      subscriptionId = updated.id;
    } else {
      const { data: created, error: insErr } = await supabaseAdmin
        .from("subscriptions")
        .insert({
          user_id: userId,
          plan_id: plan.id,
          status,
          payment_method: data.payment_method,
          whatsapp_addon: data.whatsapp_addon,
          trial_ends_at: trialEnds?.toISOString() ?? null,
          current_period_start: periodStart.toISOString(),
          current_period_end: periodEnd.toISOString(),
        })
        .select("id")
        .single();
      if (insErr || !created) throw new Error("Falha ao criar assinatura.");
      subscriptionId = created.id;
    }

    await supabase.from("profiles").update({ plan: plan.id }).eq("id", userId);

    // Mock: trial → fatura pendente (cobrada após o teste). Sem trial → paga.
    const { error: invErr } = await supabaseAdmin.from("invoices").insert({
      user_id: userId,
      subscription_id: subscriptionId,
      plan_id: plan.id,
      amount_cents: totalCents,
      status: isNew ? "pending" : "paid",
      payment_method: data.payment_method,
      whatsapp_addon: data.whatsapp_addon,
      paid_at: isNew ? null : now.toISOString(),
      due_at: isNew ? trialEnds!.toISOString() : null,
    });
    if (invErr) console.error("[billing] invoice insert", invErr);

    return { ok: true, subscriptionId, trial: isNew, trial_ends_at: trialEnds?.toISOString() ?? null };
  });

/* ------------------------------------------------------------------ */
/* Alterar forma de pagamento                                          */
/* ------------------------------------------------------------------ */
const paymentMethodSchema = z.object({ payment_method: z.enum(PAYMENT_METHODS) });

export const updatePaymentMethod = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => paymentMethodSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("subscriptions")
      .update({ payment_method: data.payment_method })
      .eq("user_id", context.userId);
    if (error) {
      console.error("[billing] updatePaymentMethod", error);
      throw new Error("Não foi possível atualizar a forma de pagamento.");
    }
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Add-on CRM WhatsApp: contratar / cancelar                          */
/* ------------------------------------------------------------------ */
const addonSchema = z.object({ enabled: z.boolean() });

export const setWhatsappAddon = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => addonSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("subscriptions")
      .update({ whatsapp_addon: data.enabled })
      .eq("user_id", context.userId);
    if (error) {
      console.error("[billing] setWhatsappAddon", error);
      throw new Error("Não foi possível atualizar o módulo CRM WhatsApp.");
    }
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Cancelar / Reativar                                                 */
/* ------------------------------------------------------------------ */
export const cancelMySubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("subscriptions")
      .update({ status: "canceled", canceled_at: new Date().toISOString() })
      .eq("user_id", context.userId);
    if (error) {
      console.error("[billing] cancel", error);
      throw new Error("Não foi possível cancelar.");
    }
    return { ok: true };
  });

export const reactivateMySubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const now = new Date();
    const nextPeriod = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("subscriptions")
      .update({
        status: "active",
        canceled_at: null,
        current_period_start: now.toISOString(),
        current_period_end: nextPeriod.toISOString(),
      })
      .eq("user_id", context.userId);
    if (error) {
      console.error("[billing] reactivate", error);
      throw new Error("Não foi possível reativar.");
    }
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Limite de cartões — usado para upgrade automático                  */
/* ------------------------------------------------------------------ */
export const getPlanUsage = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ used: number; limit: number; plan_id: string | null }> => {
    const { data: sub } = await context.supabase
      .from("subscriptions")
      .select("plan_id, plan:plans(card_limit)")
      .eq("user_id", context.userId)
      .maybeSingle();

    const { data: ests } = await context.supabase
      .from("establishments")
      .select("id")
      .eq("owner_id", context.userId);
    const estIds = (ests ?? []).map((e) => e.id);

    let used = 0;
    if (estIds.length > 0) {
      const { count } = await context.supabase
        .from("wallet_cards")
        .select("id", { count: "exact", head: true })
        .in("establishment_id", estIds);
      used = count ?? 0;
    }

    const limit =
      (sub as unknown as { plan?: { card_limit?: number } } | null)?.plan?.card_limit ?? 0;
    return {
      used,
      limit,
      plan_id: (sub as { plan_id?: string } | null)?.plan_id ?? null,
    };
  });