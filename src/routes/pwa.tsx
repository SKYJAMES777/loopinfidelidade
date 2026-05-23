import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PwaBottomNav } from "@/components/loopin/PwaBottomNav";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";

export const Route = createFileRoute("/pwa")({
  head: () => ({ meta: [{ title: "Loopin — meu Wallet" }] }),
  component: PwaLayout,
});

function PwaLayout() {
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