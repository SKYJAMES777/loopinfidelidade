import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { AdminSidebar } from "@/components/loopin/AdminSidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { AuthGuard } from "@/components/auth/AuthGuard";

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
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginRoute = pathname === "/admin/login";

  // Se o caminho não começar com /admin (ex: transição para /app/login), evitar executar o AuthGuard
  if (!pathname.startsWith("/admin")) {
    return <Outlet />;
  }

  if (isLoginRoute) {
    return (
      <div className="min-h-screen relative bg-space-950">
        <AmbientGlows />
        <Outlet />
      </div>
    );
  }

  return (
    <AuthGuard requiredRole="SUPER_ADMIN" loginPath="/admin/login">
      <div className="min-h-screen relative">
        <AmbientGlows />
        <AdminSidebar />
        <main className="lg:pl-64 pt-14 lg:pt-0 min-h-screen">
          <Outlet />
        </main>
      </div>
    </AuthGuard>
  );
}