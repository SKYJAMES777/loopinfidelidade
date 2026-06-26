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

const SNAPSHOT_CACHE_KEY = "loopin:auth-snapshot:v1";

function readCachedSnapshot(token: string): AuthSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SNAPSHOT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token: string; snapshot: AuthSnapshot };
    return parsed.token === token ? parsed.snapshot : null;
  } catch {
    return null;
  }
}

function writeCachedSnapshot(token: string, snapshot: AuthSnapshot) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(SNAPSHOT_CACHE_KEY, JSON.stringify({ token, snapshot }));
  } catch {
    /* ignore */
  }
}

function clearCachedSnapshot() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(SNAPSHOT_CACHE_KEY);
  } catch {
    /* ignore */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const fetchSnapshot = useServerFn(getAuthSnapshot);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const fetchSnapshotRef = useRef(fetchSnapshot);
  const inflightRef = useRef<{ token: string; promise: Promise<AuthSnapshot> } | null>(null);
  const hydratedTokenRef = useRef<string | null>(null);

  fetchSnapshotRef.current = fetchSnapshot;

  const applySession = useCallback(async (session: Session | null, reason: string) => {
    if (!session?.user) {
      console.log("[auth] sessão ausente", { motivo: reason });
      hydratedTokenRef.current = null;
      inflightRef.current = null;
      clearCachedSnapshot();
      setUser(null);
      setLoading(false);
      setInitialized(true);
      return;
    }

    const token = session.access_token;

    if (hydratedTokenRef.current === token) {
      setLoading(false);
      setInitialized(true);
      return;
    }

    // Try synchronous cache first → zero-latency on reload
    const cached = readCachedSnapshot(token);
    if (cached) {
      hydratedTokenRef.current = token;
      setUser(cached);
      setLoading(false);
      setInitialized(true);
      return;
    }

    setLoading(true);

    // Dedupe concurrent fetches for the same token (covers TOKEN_REFRESHED + INITIAL_SESSION race)
    if (!inflightRef.current || inflightRef.current.token !== token) {
      inflightRef.current = { token, promise: fetchSnapshotRef.current() };
    }

    try {
      const snapshot = await inflightRef.current.promise;
      // Stale-event guard: if token rotated while awaiting, ignore
      if (hydratedTokenRef.current && hydratedTokenRef.current !== token) return;
      hydratedTokenRef.current = token;
      writeCachedSnapshot(token, snapshot);
      setUser(snapshot);
      console.log("[auth] sessão hidratada", { motivo: reason, papel: snapshot.role });
    } catch (error) {
      console.error("[auth] falha ao hidratar a sessão", error);
      setUser(null);
    } finally {
      // Sempre liberar o promise em voo para permitir nova tentativa em eventos futuros.
      if (inflightRef.current?.token === token) inflightRef.current = null;
      setLoading(false);
      setInitialized(true);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      // INITIAL_SESSION fires on mount → no need for a separate getSession() call.
      // Defer to avoid running inside the supabase-js listener.
      setTimeout(() => {
        if (!active) return;
        void applySession(session, event);
      }, 0);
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
    clearCachedSnapshot();
    hydratedTokenRef.current = null;
    inflightRef.current = null;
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