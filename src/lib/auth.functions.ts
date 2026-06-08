import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type AuthSnapshot = {
  id: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "ESTABLISHMENT";
  tenant?: string;
  enabled: boolean;
};

export const getAuthSnapshot = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AuthSnapshot> => {
    const { userId } = context;

    const [{ data: roleRow, error: roleError }, { data: profile, error: profileError }, { data: authUser, error: authError }] = await Promise.all([
      supabaseAdmin.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
      supabaseAdmin.from("profiles").select("name, tenant, enabled").eq("id", userId).maybeSingle(),
      supabaseAdmin.auth.admin.getUserById(userId),
    ]);

    if (roleError) { console.error("server-fn error", roleError); throw new Error("Operação falhou. Tente novamente."); }
    if (profileError) { console.error("server-fn error", profileError); throw new Error("Operação falhou. Tente novamente."); }
    if (authError) { console.error("server-fn error", authError); throw new Error("Operação falhou. Tente novamente."); }

    const email = authUser.user?.email ?? "";
    let role = roleRow?.role as AuthSnapshot["role"] | undefined;

    // Fallback: garantir role default (ESTABLISHMENT) caso o trigger não tenha rodado.
    // Allowlist de SUPER_ADMIN permanece restrita aos emails de staff.
    if (!role) {
      const staffEmails = ["admin@loopin.com", "alexanderaraldi@gmail.com"];
      const fallbackRole: AuthSnapshot["role"] = staffEmails.includes(email) ? "SUPER_ADMIN" : "ESTABLISHMENT";
      const { error: insertError } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: userId, role: fallbackRole });
      if (insertError && insertError.code !== "23505") {
        console.error("server-fn error (role fallback)", insertError);
        throw new Error("Não foi possível inicializar sua conta. Tente novamente.");
      }
      role = fallbackRole;
    }

    // Garantir profile caso o trigger não tenha criado.
    if (!profile) {
      await supabaseAdmin
        .from("profiles")
        .insert({ id: userId, name: email.split("@")[0] ?? "", enabled: true })
        .then(() => {}, (e) => console.error("server-fn error (profile fallback)", e));
    }

    return {
      id: userId,
      email,
      name: profile?.name ?? email.split("@")[0] ?? "",
      role,
      tenant: profile?.tenant ?? undefined,
      enabled: profile?.enabled ?? true,
    };
  });