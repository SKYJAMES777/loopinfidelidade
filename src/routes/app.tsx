import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { Sidebar } from "@/components/loopin/Sidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { SubscriptionGate } from "@/components/auth/SubscriptionGate";

export const Route = createFileRoute("/app")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    if (location.pathname === "/app/login") return;
    const { supabase } = await import("@/integrations/supabase/client");
    // Leitura local da sessão (zero rede). A revalidação real acontece nos server fns
    // via requireSupabaseAuth — aqui só precisamos do gate de UX.
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/app/login", replace: true });
  },
  component: AppLayout,
});

function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginRoute = pathname === "/app/login";

  // Se o caminho não começar com /app (ex: transição para /admin/login), evitar executar o AuthGuard
  if (!pathname.startsWith("/app")) {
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
    <AuthGuard requiredRole="ESTABLISHMENT" loginPath="/app/login">
      <SubscriptionGate>
        <div className="min-h-screen relative">
          <AmbientGlows />
          <Sidebar />
          <main className="lg:pl-64 pt-14 lg:pt-0 min-h-screen">
            <Outlet />
          </main>
        </div>
      </SubscriptionGate>
    </AuthGuard>
  );
}
