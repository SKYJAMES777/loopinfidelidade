import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type Reward = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  costPoints: number;
  validityDays: number;
  active: boolean;
  createdAt: string;
};

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().nullable(),
  imageUrl: z.string().trim().url().max(500).optional().nullable().or(z.literal("")),
  costPoints: z.number().int().positive().max(1_000_000),
  validityDays: z.number().int().positive().max(3650).default(30),
  active: z.boolean().default(true),
});

async function getOwnedEstablishment(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("establishments").select("id, name").eq("owner_id", userId).maybeSingle();
  if (error) throw new Error("Falha ao localizar estabelecimento.");
  if (!data) throw new Error("Crie o QR da loja antes de cadastrar prêmios.");
  return data;
}

export const listMyRewards = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Reward[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const est = await getOwnedEstablishment(context.userId);
    const { data, error } = await supabaseAdmin
      .from("rewards")
      .select("id, name, description, image_url, cost_points, validity_days, active, created_at")
      .eq("establishment_id", est.id)
      .order("created_at", { ascending: false });
    if (error) throw new Error("Falha ao listar prêmios.");
    return (data ?? []).map((r) => ({
      id: r.id, name: r.name, description: r.description, imageUrl: r.image_url,
      costPoints: r.cost_points, validityDays: r.validity_days, active: r.active, createdAt: r.created_at,
    }));
  });

export const upsertReward = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => upsertSchema.parse(data))
  .handler(async ({ data, context }): Promise<{ id: string }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const est = await getOwnedEstablishment(context.userId);
    const payload = {
      establishment_id: est.id,
      name: data.name,
      description: data.description ?? null,
      image_url: data.imageUrl ? data.imageUrl : null,
      cost_points: data.costPoints,
      validity_days: data.validityDays,
      active: data.active,
    };
    if (data.id) {
      const { error } = await supabaseAdmin.from("rewards").update(payload).eq("id", data.id).eq("establishment_id", est.id);
      if (error) throw new Error("Falha ao atualizar prêmio: " + error.message);
      return { id: data.id };
    }
    const { data: row, error } = await supabaseAdmin.from("rewards").insert(payload).select("id").single();
    if (error) throw new Error("Falha ao criar prêmio: " + error.message);
    return { id: row.id };
  });

const deleteSchema = z.object({ id: z.string().uuid() });
export const deleteReward = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => deleteSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const est = await getOwnedEstablishment(context.userId);
    const { error } = await supabaseAdmin.from("rewards").delete().eq("id", data.id).eq("establishment_id", est.id);
    if (error) throw new Error("Falha ao excluir prêmio.");
    return { ok: true };
  });