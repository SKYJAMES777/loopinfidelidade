import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "SUPER_ADMIN" | "ESTABLISHMENT" | "CUSTOMER";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  tenant?: string;
};

export const MOCK_USERS: Record<string, AuthUser> = {
  "admin@loopin.com": {
    id: "u_admin",
    name: "Loopin Admin",
    email: "admin@loopin.com",
    role: "SUPER_ADMIN",
  },
  "pizza@test.com": {
    id: "u_est_1",
    name: "Pizzaria Bella",
    email: "pizza@test.com",
    role: "ESTABLISHMENT",
    tenant: "Pizzaria Bella",
  },
  "cliente@test.com": {
    id: "u_cust_1",
    name: "Alex Marcondes",
    email: "cliente@test.com",
    role: "CUSTOMER",
  },
};

const STORAGE_KEY = "loopin.session";

type AuthCtx = {
  user: AuthUser | null;
  login: (email: string) => AuthUser | null;
  logout: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login = (email: string) => {
    const u = MOCK_USERS[email.toLowerCase().trim()] ?? null;
    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      setUser(u);
    }
    return u;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside <AuthProvider>");
  return c;
}

export function routeForRole(role: Role): string {
  if (role === "SUPER_ADMIN") return "/admin";
  if (role === "ESTABLISHMENT") return "/app";
  return "/pwa";
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}