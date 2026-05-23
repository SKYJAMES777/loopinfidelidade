import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AdminSidebar } from "@/components/loopin/AdminSidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { useAuth, routeForRole } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Super Admin — Loopin" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate({ to: "/login" }); return; }
    if (user.role !== "SUPER_ADMIN") navigate({ to: routeForRole(user.role) });
  }, [user, navigate]);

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