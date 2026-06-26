import { createFileRoute, Outlet, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Sidebar } from "@/components/loopin/Sidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { useAuth, routeForRole } from "@/lib/auth";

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
  const { user, loading, initialized, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginRoute = pathname === "/app/login";
  // Módulo de geofence desabilitado (sprint de estabilização). Apenas UI.

  useEffect(() => {
    if (isLoginRoute) return;
    if (!initialized || loading) return;
    if (!user) {
      console.log("[auth] redirecionando para login", { origem: pathname, destino: "/app/login", motivo: "sessao_ausente" });
      navigate({ to: "/app/login", replace: true });
      return;
    }
    if (user.role !== "ESTABLISHMENT") {
      const destination = routeForRole(user.role);
      console.log("[auth] redirecionando por papel incorreto", { origem: pathname, destino: destination });
      navigate({ to: destination, replace: true });
      return;
    }
    if (!user.enabled) {
      signOut().then(() => navigate({ to: "/app/login", replace: true }));
    }
  }, [user, loading, initialized, navigate, isLoginRoute, signOut, pathname]);

  if (isLoginRoute) {
    return (
      <div className="min-h-screen relative bg-space-950">
        <AmbientGlows />
        <Outlet />
      </div>
    );
  }

  if (!initialized || loading || !user || user.role !== "ESTABLISHMENT" || !user.enabled) {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        {user && !user.enabled
          ? "Sua conta foi desabilitada. Entre em contato com o suporte."
          : "Entrando no painel…"}
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <AmbientGlows />
      <Sidebar />
      <main className="lg:pl-64 pt-14 lg:pt-0 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
