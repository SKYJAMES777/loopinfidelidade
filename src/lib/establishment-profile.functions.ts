import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type MyEstablishment = {
  id: string;
  name: string;
  address: string | null;
  formatted_address: string | null;
  latitude: number | null;
  longitude: number | null;
  place_id: string | null;
};

export const getMyEstablishment = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MyEstablishment | null> => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("establishments")
      .select("id, name, address, formatted_address, latitude, longitude, place_id")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return data;
  });

export const upsertMyEstablishment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        name: z.string().min(1).max(200),
        address: z.string().min(3).max(500).optional().nullable(),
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

    if (data.address && data.address.trim().length > 2) {
      const { geocodeAddress } = await import("./maps.functions");
      try {
        const g = await geocodeAddress({ data: { address: data.address } });
        geo = g;
      } catch (e) {
        // Save without geo if lookup fails, propagate the message.
        throw new Error(
          `Não foi possível localizar o endereço: ${(e as Error).message}`,
        );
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
      address: data.address ?? null,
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
        .select("id, name, address, formatted_address, latitude, longitude, place_id")
        .single();
      if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
      return row;
    }

    const { data: row, error } = await supabase
      .from("establishments")
      .insert(payload)
      .select("id, name, address, formatted_address, latitude, longitude, place_id")
      .single();
    if (error) { console.error("server-fn error", error); throw new Error("Operação falhou. Tente novamente."); }
    return row;
  });