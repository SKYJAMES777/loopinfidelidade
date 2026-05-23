import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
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

  const [{ data: roleRow }, { data: profile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", uid).maybeSingle(),
    supabase.from("profiles").select("name, tenant, enabled").eq("id", uid).maybeSingle(),
  ]);

  if (!roleRow?.role) return null;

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

  useEffect(() => {
    let active = true;

    // 1. listener first (don't await inside it — defer)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      // mark loading while we hydrate so guards don't redirect prematurely
      if (active) setLoading(true);
      setTimeout(async () => {
        const u = await hydrateUser(session);
        if (!active) return;
        setUser(u);
        setLoading(false);
      }, 0);
    });

    // 2. then initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        if (active) setLoading(false);
        return;
      }
      const u = await hydrateUser(session);
      if (!active) return;
      setUser(u);
      setLoading(false);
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

  return (
    <Ctx.Provider value={{ user, loading, signIn, signUp, signOut, logout: signOut }}>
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