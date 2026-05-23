import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { PwaBottomNav } from "@/components/loopin/PwaBottomNav";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { useAuth, routeForRole } from "@/lib/auth";

export const Route = createFileRoute("/pwa")({
  head: () => ({ meta: [{ title: "Loopin — meu Wallet" }] }),
  component: PwaLayout,
});

function PwaLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate({ to: "/login" }); return; }
    if (user.role !== "CUSTOMER") navigate({ to: routeForRole(user.role) });
  }, [user, navigate]);

  if (!user || user.role !== "CUSTOMER") {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        Verificando sessão…
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-space-950">
      <AmbientGlows />
      <main className="max-w-md mx-auto pb-24 min-h-screen">
        <Outlet />
      </main>
      <PwaBottomNav />
    </div>
  );
}