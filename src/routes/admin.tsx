import { createFileRoute, Outlet, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { AdminSidebar } from "@/components/loopin/AdminSidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { useAuth, routeForRole } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    if (location.pathname === "/admin/login") return;
    const { supabase } = await import("@/integrations/supabase/client");
    // Leitura local da sessão (zero rede). O servidor revalida em cada server fn.
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/admin/login", replace: true });
  },
  head: () => ({ meta: [{ title: "Super Admin — Loopin" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user, loading, initialized } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginRoute) return;
    if (!initialized || loading) return;
    if (!user) {
      console.log("[auth] redirecionando para login", { origem: pathname, destino: "/admin/login", motivo: "sessao_ausente" });
      navigate({ to: "/admin/login", replace: true });
      return;
    }
    if (user.role !== "SUPER_ADMIN") {
      const destination = routeForRole(user.role);
      console.log("[auth] redirecionando por papel incorreto", { origem: pathname, destino: destination });
      navigate({ to: destination, replace: true });
    }
  }, [user, loading, initialized, navigate, isLoginRoute, pathname]);

  if (isLoginRoute) {
    return (
      <div className="min-h-screen relative bg-space-950">
        <AmbientGlows />
        <Outlet />
      </div>
    );
  }

  if (!initialized || loading || !user || user.role !== "SUPER_ADMIN") {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        Entrando no painel…
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <AmbientGlows />
      <AdminSidebar />
      <main className="lg:pl-64 pt-14 lg:pt-0 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}