import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type StoreQrSnapshot = {
  establishmentId: string;
  establishmentName: string;
  code: string;
  enrollUrl: string;
};

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 32) || "loja";
}

const PUBLIC_BASE = "https://loopinfidelidade.lovable.app";

export const getOrCreateStoreQr = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<StoreQrSnapshot> => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // 1. Encontrar (ou criar) o establishment do owner.
    let { data: est, error: estErr } = await supabase
      .from("establishments")
      .select("id, name, slug")
      .eq("owner_id", userId)
      .maybeSingle();

    if (estErr) { console.error("[qr] estErr", estErr); throw new Error("Não foi possível carregar o estabelecimento."); }

    if (!est) {
      const { data: profile } = await supabaseAdmin
        .from("profiles").select("name").eq("id", userId).maybeSingle();
      const name = profile?.name || "Meu estabelecimento";
      const baseSlug = slugify(name) + "-" + userId.replace(/-/g, "").slice(0, 8);
      const { data: created, error: createErr } = await supabaseAdmin
        .from("establishments")
        .insert({ owner_id: userId, name, slug: baseSlug })
        .select("id, name, slug").single();
      if (createErr) {
        console.error("[qr] createEst", createErr);
        throw new Error("Não foi possível criar o estabelecimento: " + createErr.message);
      }
      est = created;
    }

    // 2. Encontrar (ou criar) o QR Code da loja.
    let { data: qr } = await supabaseAdmin
      .from("qr_codes")
      .select("code")
      .eq("establishment_id", est.id)
      .eq("type", "STORE")
      .eq("enabled", true)
      .maybeSingle();

    if (!qr) {
      // tenta até 5 vezes evitando colisão no índice único de qr_codes.code
      let attempt = 0;
      let lastErr: { message: string } | null = null;
      while (attempt < 5 && !qr) {
        const code = (est.slug || slugify(est.name)) + "-" + Math.random().toString(36).slice(2, 10);
        const { data: createdQr, error: qrErr } = await supabaseAdmin
          .from("qr_codes")
          .insert({ establishment_id: est.id, type: "STORE", code, enabled: true })
          .select("code").single();
        if (!qrErr) { qr = createdQr; break; }
        lastErr = qrErr;
        attempt += 1;
      }
      if (!qr) {
        console.error("[qr] createQr", lastErr);
        throw new Error("Não foi possível gerar o QR Code: " + (lastErr?.message ?? "desconhecido"));
      }
    }

    return {
      establishmentId: est.id,
      establishmentName: est.name,
      code: qr.code,
      enrollUrl: `${PUBLIC_BASE}/c/${qr.code}`,
    };
  });