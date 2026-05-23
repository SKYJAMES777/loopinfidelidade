import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";

export type Role = "SUPER_ADMIN" | "ESTABLISHMENT";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  tenant?: string;
  enabled: boolean;
};

type AuthCtx = {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (params: {
    email: string;
    password: string;
    name: string;
    tenant?: string;
    expectedRole: Role;
  }) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  // legacy alias used by older screens
  logout: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);

async function hydrateUser(session: Session | null): Promise<AuthUser | null> {
  if (!session?.user) return null;
  const uid = session.user.id;

  console.log("[auth] sessão carregada", { userId: uid, email: session.user.email ?? "" });

  const [{ data: roleRow, error: roleError }, { data: profile, error: profileError }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", uid).maybeSingle(),
    supabase.from("profiles").select("name, tenant, enabled").eq("id", uid).maybeSingle(),
  ]);

  if (roleError) {
    console.error("[auth] erro ao carregar role", roleError);
    throw new Error(roleError.message);
  }

  if (profileError) {
    console.error("[auth] erro ao carregar perfil", profileError);
    throw new Error(profileError.message);
  }

  if (!roleRow?.role) {
    console.error("[auth] role indefinida para o usuário", { userId: uid });
    throw new Error("Role não encontrada para o usuário autenticado.");
  }

  console.log("[auth] role carregada", { userId: uid, role: roleRow.role, enabled: profile?.enabled ?? true });

  return {
    id: uid,
    email: session.user.email ?? "",
    name: profile?.name ?? session.user.email?.split("@")[0] ?? "",
    role: roleRow.role as Role,
    tenant: profile?.tenant ?? undefined,
    enabled: profile?.enabled ?? true,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const hydrateRunId = useRef(0);

  const applySession = useCallback(async (session: Session | null, reason: string) => {
    const runId = ++hydrateRunId.current;

    if (!session?.user) {
      console.log("[auth] sessão ausente", { reason });
      setUser(null);
      setLoading(false);
      setInitialized(true);
      return;
    }

    setLoading(true);
    console.log("[auth] iniciando hidratação", { reason, userId: session.user.id });

    try {
      const hydratedUser = await hydrateUser(session);
      if (hydrateRunId.current !== runId) return;

      setUser(hydratedUser);
      console.log("[auth] hidratação concluída", {
        reason,
        userId: hydratedUser.id,
        role: hydratedUser.role,
        redirectTo: routeForRole(hydratedUser.role),
      });
    } catch (error) {
      if (hydrateRunId.current !== runId) return;

      console.error("[auth] falha na hidratação", error);
      setUser(null);
    } finally {
      if (hydrateRunId.current !== runId) return;
      setLoading(false);
      setInitialized(true);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      console.log("[auth] evento recebido", { event, hasSession: Boolean(session) });
      setTimeout(async () => {
        if (!active) return;
        await applySession(session, event);
      }, 0);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("[auth] erro ao restaurar sessão", error);
        setUser(null);
        setLoading(false);
        setInitialized(true);
        return;
      }

      void applySession(data.session, "GET_SESSION");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn: AuthCtx["signIn"] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: error.message };
    return {};
  };

  const signUp: AuthCtx["signUp"] = async ({ email, password, name, tenant, expectedRole }) => {
    const redirectUrl = `${window.location.origin}/`;
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          name,
          tenant,
          // server-side trigger validates & assigns the actual role.
          // admin@loopin.com -> SUPER_ADMIN automatically; otherwise ESTABLISHMENT.
          role: expectedRole,
        },
      },
    });
    if (error) return { error: error.message };
    return {};
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, initialized, signIn, signUp, signOut, logout: signOut }),
    [user, loading, initialized],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside <AuthProvider>");
  return c;
}

export function routeForRole(role: Role): string {
  if (role === "SUPER_ADMIN") return "/admin";
  return "/app";
}