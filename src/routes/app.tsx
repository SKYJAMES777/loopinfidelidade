import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Sidebar } from "@/components/loopin/Sidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { useAuth, routeForRole } from "@/lib/auth";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginRoute = pathname === "/app/login";

  useEffect(() => {
    if (isLoginRoute) return;
    if (loading) return;
    if (!user) {
      navigate({ to: "/app/login" });
      return;
    }
    if (user.role !== "ESTABLISHMENT") {
      navigate({ to: routeForRole(user.role) });
      return;
    }
    if (!user.enabled) {
      signOut().then(() => navigate({ to: "/app/login" }));
    }
  }, [user, loading, navigate, isLoginRoute, signOut]);

  if (isLoginRoute) {
    return (
      <div className="min-h-screen relative bg-space-950">
        <AmbientGlows />
        <Outlet />
      </div>
    );
  }

  if (loading || !user || user.role !== "ESTABLISHMENT" || !user.enabled) {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        {user && !user.enabled
          ? "Sua conta foi desabilitada. Entre em contato com o suporte."
          : "Verificando sessão…"}
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <AmbientGlows />
      <Sidebar />
      <main className="pl-64 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
