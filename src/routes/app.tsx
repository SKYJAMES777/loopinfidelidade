import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Sidebar } from "@/components/loopin/Sidebar";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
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
