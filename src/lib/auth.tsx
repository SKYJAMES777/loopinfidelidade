import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";
import { getAuthSnapshot, type AuthSnapshot } from "@/lib/auth.functions";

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

async function hydrateUser(session: Session | null, fetchSnapshot: () => Promise<AuthSnapshot>): Promise<AuthUser | null> {
  if (!session?.user) return null;
  const uid = session.user.id;

  console.log("[auth] sessão carregada", { userId: uid, email: session.user.email ?? "" });
  const snapshot = await fetchSnapshot();

  console.log("[auth] role carregada", { userId: uid, role: snapshot.role, enabled: snapshot.enabled });

  return snapshot;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const fetchSnapshot = useServerFn(getAuthSnapshot);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const hydrateRunId = useRef(0);
  const fetchSnapshotRef = useRef(fetchSnapshot);
  const lastHydratedTokenRef = useRef<string | null>(null);

  fetchSnapshotRef.current = fetchSnapshot;

  const applySession = useCallback(async (session: Session | null, reason: string) => {
    const runId = ++hydrateRunId.current;

    if (!session?.user) {
      console.log("[auth] sessão ausente", { reason });
      lastHydratedTokenRef.current = null;
      setUser(null);
      setLoading(false);
      setInitialized(true);
      return;
    }

    if (lastHydratedTokenRef.current === session.access_token) {
      console.log("[auth] sessão já hidratada", { reason, userId: session.user.id });
      setLoading(false);
      setInitialized(true);
      return;
    }

    setLoading(true);
    console.log("[auth] iniciando hidratação", { reason, userId: session.user.id });

    try {
      const hydratedUser = await hydrateUser(session, () => fetchSnapshotRef.current());
      if (hydrateRunId.current !== runId) return;

      if (!hydratedUser) {
        setUser(null);
        return;
      }

      lastHydratedTokenRef.current = session.access_token;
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
  if (role === "SUPER_ADMIN") return "/admin/dashboard";
  return "/app/dashboard";
}