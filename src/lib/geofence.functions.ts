import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const CampaignInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1).max(120),
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(300),
  url: z.string().max(500).optional().nullable(),
  radius_m: z.number().int().min(20).max(10000),
  cooldown_minutes: z.number().int().min(0).max(10080),
  enabled: z.boolean().default(true),
});

function haversineMeters(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const listMyGeofenceCampaigns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: est, error: e1 } = await supabase
      .from("establishments")
      .select("id, name, latitude, longitude, formatted_address")
      .eq("owner_id", userId)
      .maybeSingle();
    if (e1) { console.error("server-fn error", e1); throw new Error("Operação falhou. Tente novamente."); }
    if (!est) return { establishment: null, campaigns: [] as any[] };
    const { data, error } = await supabase
      .from("geofence_campaigns")
      .select("*")
      .eq("establishment_id", est.id)
      .order("created_at", { ascending: false });
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return { establishment: est, campaigns: data ?? [] };
  });

export const upsertGeofenceCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => CampaignInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: est, error: e1 } = await supabase
      .from("establishments")
      .select("id")
      .eq("owner_id", userId)
      .maybeSingle();
    if (e1) { console.error("server-fn error", e1); throw new Error("Operação falhou. Tente novamente."); }
    if (!est) throw new Error("Cadastre seu estabelecimento primeiro");
    const payload = {
      establishment_id: est.id,
      name: data.name,
      title: data.title,
      body: data.body,
      url: data.url ?? null,
      radius_m: data.radius_m,
      cooldown_minutes: data.cooldown_minutes,
      enabled: data.enabled,
    };
    if (data.id) {
      const { error } = await supabase
        .from("geofence_campaigns")
        .update(payload)
        .eq("id", data.id)
        .eq("establishment_id", est.id);
      if (error) {
        console.error("upsertGeofenceCampaign update", error);
        throw new Error("Falha ao atualizar a campanha.");
      }
      return { id: data.id };
    }
    const { data: row, error } = await supabase
      .from("geofence_campaigns")
      .insert(payload)
      .select("id")
      .single();
    if (error) {
      console.error("upsertGeofenceCampaign insert", error);
      throw new Error("Falha ao criar a campanha.");
    }
    return { id: row.id };
  });

export const deleteGeofenceCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: est, error: e1 } = await supabase
      .from("establishments")
      .select("id")
      .eq("owner_id", userId)
      .maybeSingle();
    if (e1) {
      console.error("deleteGeofenceCampaign est", e1);
      throw new Error("Falha ao validar estabelecimento.");
    }
    if (!est) throw new Error("Estabelecimento não encontrado.");
    const { error } = await supabase
      .from("geofence_campaigns")
      .delete()
      .eq("id", data.id)
      .eq("establishment_id", est.id);
    if (error) {
      console.error("deleteGeofenceCampaign", error);
      throw new Error("Falha ao remover a campanha.");
    }
    return { ok: true };
  });

export const checkGeofenceProximity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) =>
    z
      .object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
      })
      .parse(i),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    // Fetch all enabled campaigns with establishment coords.
    const { data: campaigns, error } = await supabaseAdmin
      .from("geofence_campaigns")
      .select(
        "id, establishment_id, title, body, url, radius_m, cooldown_minutes, establishments:establishment_id(latitude, longitude)",
      )
      .eq("enabled", true);
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }

    const fired: { campaign_id: string; distance_m: number }[] = [];
    const { sendWebPush } = await import("./push.server");

    for (const c of campaigns ?? []) {
      const est = (c as any).establishments as
        | { latitude: number | null; longitude: number | null }
        | null;
      if (!est?.latitude || !est?.longitude) continue;
      const distance = haversineMeters(
        data.latitude,
        data.longitude,
        est.latitude,
        est.longitude,
      );
      if (distance > c.radius_m) continue;

      // Cooldown check
      const since = new Date(
        Date.now() - c.cooldown_minutes * 60 * 1000,
      ).toISOString();
      const { data: recent } = await supabaseAdmin
        .from("geofence_triggers")
        .select("id")
        .eq("campaign_id", c.id)
        .eq("user_id", userId)
        .gte("triggered_at", since)
        .limit(1);
      if (recent && recent.length > 0) continue;

      // Log trigger
      await supabaseAdmin.from("geofence_triggers").insert({
        campaign_id: c.id,
        user_id: userId,
        establishment_id: c.establishment_id,
        latitude: data.latitude,
        longitude: data.longitude,
        distance_m: distance,
      });

      // Send push to all subscriptions of this user
      const { data: subs } = await supabaseAdmin
        .from("push_subscriptions")
        .select("endpoint, p256dh, auth")
        .eq("user_id", userId);
      for (const s of subs ?? []) {
        const res = await sendWebPush(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          { title: c.title, body: c.body, url: c.url ?? "/app/dashboard" },
        );
        if (!res.ok && res.gone) {
          await supabaseAdmin
            .from("push_subscriptions")
            .delete()
            .eq("endpoint", s.endpoint);
        }
      }

      fired.push({ campaign_id: c.id, distance_m: distance });
    }

    // Also restrict normal user view via RLS-safe path
    void supabase;
    return { fired };
  });