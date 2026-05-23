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

    if (roleError) throw new Error(roleError.message);
    if (profileError) throw new Error(profileError.message);
    if (authError) throw new Error(authError.message);

    const role = roleRow?.role as AuthSnapshot["role"] | undefined;
    if (!role) throw new Error("Role não encontrada para o usuário autenticado.");

    const email = authUser.user?.email ?? "";

    return {
      id: userId,
      email,
      name: profile?.name ?? email.split("@")[0] ?? "",
      role,
      tenant: profile?.tenant ?? undefined,
      enabled: profile?.enabled ?? true,
    };
  });