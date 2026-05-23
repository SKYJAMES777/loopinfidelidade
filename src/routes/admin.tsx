import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { AdminSidebar } from "@/components/loopin/AdminSidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { useAuth, routeForRole } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Super Admin — Loopin" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginRoute) return;
    if (loading) return;
    if (!user) { navigate({ to: "/admin/login" }); return; }
    if (user.role !== "SUPER_ADMIN") navigate({ to: routeForRole(user.role) });
  }, [user, loading, navigate, isLoginRoute]);

  if (isLoginRoute) {
    return (
      <div className="min-h-screen relative bg-space-950">
        <AmbientGlows />
        <Outlet />
      </div>
    );
  }

  if (loading || !user || user.role !== "SUPER_ADMIN") {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        Verificando sessão…
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <AmbientGlows />
      <AdminSidebar />
      <main className="pl-64 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}