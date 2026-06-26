import React, { useEffect } from "react";
import { Navigate } from "@tanstack/react-router";
import { useAuth, Role, routeForRole } from "@/lib/auth";

interface AuthGuardProps {
  requiredRole: Role;
  loginPath: "/admin/login" | "/app/login";
  children: React.ReactNode;
}

export function AuthGuard({ requiredRole, loginPath, children }: AuthGuardProps) {
  const { user, loading, initialized, signOut } = useAuth();

  // Se a conta for desativada, realizar o logout automático.
  // Colocamos isso em um useEffect para evitar efeitos colaterais durante a renderização.
  useEffect(() => {
    if (initialized && !loading && user && !user.enabled) {
      console.warn("[AuthGuard] usuário desabilitado, efetuando logout...");
      void signOut();
    }
  }, [user, loading, initialized, signOut]);

  if (!initialized || loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        Carregando painel...
      </div>
    );
  }

  if (!user) {
    console.log("[AuthGuard] redirecionando para login (sem usuário)", { loginPath });
    return <Navigate to={loginPath} replace />;
  }

  if (!user.enabled) {
    console.log("[AuthGuard] usuário desabilitado, impedindo renderização");
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        Sua conta foi desabilitada. Entre em contato com o suporte.
      </div>
    );
  }

  if (user.role !== requiredRole) {
    const destination = routeForRole(user.role);
    console.log("[AuthGuard] papel incorreto, redirecionando", {
      papelAtual: user.role,
      papelNecessario: requiredRole,
      destino: destination,
    });
    return <Navigate to={destination} replace />;
  }

  return <>{children}</>;
}
