import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Sidebar } from "@/components/loopin/Sidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { useAuth, routeForRole } from "@/lib/auth";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginRoute = pathname === "/app/login";

  useEffect(() => {
    if (isLoginRoute) return;
    if (!user) {
      navigate({ to: "/app/login" });
      return;
    }
    if (user.role !== "ESTABLISHMENT") {
      navigate({ to: routeForRole(user.role) });
    }
  }, [user, navigate, isLoginRoute]);

  if (isLoginRoute) {
    return (
      <div className="min-h-screen relative bg-space-950">
        <AmbientGlows />
        <Outlet />
      </div>
    );
  }

  if (!user || user.role !== "ESTABLISHMENT") {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        Verificando sessão…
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
