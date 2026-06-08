import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

async function assertSuperAdmin(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "SUPER_ADMIN")
    .maybeSingle();
  if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
  if (!data) throw new Error("Forbidden: Super Admin required");
}

export type EstablishmentRow = {
  id: string;
  name: string | null;
  tenant: string | null;
  email: string;
  enabled: boolean;
  created_at: string;
  plan: string;
};

export const PLAN_OPTIONS = [
  { name: "Starter", cards: 200, price: 97 },
  { name: "Growth", cards: 500, price: 197 },
  { name: "Pro", cards: 1000, price: 347 },
  { name: "Scale", cards: 3000, price: 697 },
  { name: "Business", cards: 5000, price: 1097 },
  { name: "Enterprise", cards: 10000, price: 1997 },
] as const;

const PLAN_NAMES = PLAN_OPTIONS.map((p) => p.name) as unknown as [string, ...string[]];

export const listEstablishments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<EstablishmentRow[]> => {
    await assertSuperAdmin(context.userId);

    // Establishment user ids
    const { data: roles, error: rolesErr } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "ESTABLISHMENT");
    if (rolesErr) { console.error("server-fn error", rolesErr); throw new Error("Operação falhou. Tente novamente."); }

    const ids = (roles ?? []).map((r) => r.user_id);
    if (ids.length === 0) return [];

    const { data: profiles, error: profErr } = await supabaseAdmin
      .from("profiles")
      .select("id, name, tenant, enabled, created_at, plan")
      .in("id", ids);
    if (profErr) { console.error("server-fn error", profErr); throw new Error("Operação falhou. Tente novamente."); }

    // Fetch emails from auth via admin API
    const emailById = new Map<string, string>();
    await Promise.all(
      ids.map(async (id) => {
        const { data } = await supabaseAdmin.auth.admin.getUserById(id);
        if (data?.user?.email) emailById.set(id, data.user.email);
      }),
    );

    return (profiles ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      tenant: p.tenant,
      enabled: p.enabled,
      created_at: p.created_at,
      plan: (p as { plan?: string }).plan ?? "Starter",
      email: emailById.get(p.id) ?? "",
    }));
  });

export const setEstablishmentEnabled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ id: z.string().uuid(), enabled: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.userId);
    const { error } = await supabaseAdmin
      .from("profiles")
      .update({ enabled: data.enabled })
      .eq("id", data.id);
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return { ok: true };
  });

export const updateEstablishmentCredentials = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        id: z.string().uuid(),
        email: z.string().trim().email().max(255).optional(),
        password: z.string().min(8).max(72).optional(),
      })
      .refine((d) => d.email || d.password, {
        message: "Informe e-mail ou senha para atualizar.",
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.userId);
    const attrs: { email?: string; password?: string; email_confirm?: boolean } = {};
    if (data.email) {
      attrs.email = data.email;
      attrs.email_confirm = true;
    }
    if (data.password) attrs.password = data.password;

    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.id, attrs);
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return { ok: true };
  });

export const updateEstablishmentPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ id: z.string().uuid(), plan: z.enum(PLAN_NAMES) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.userId);
    const { error } = await supabaseAdmin
      .from("profiles")
      .update({ plan: data.plan })
      .eq("id", data.id);
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return { ok: true };
  });