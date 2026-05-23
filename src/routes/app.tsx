import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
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

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (user.role !== "ESTABLISHMENT") {
      navigate({ to: routeForRole(user.role) });
    }
  }, [user, navigate]);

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
