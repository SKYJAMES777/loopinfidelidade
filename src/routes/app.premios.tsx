import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { EmptyState } from "@/components/loopin/EmptyState";
import { rewards } from "@/lib/mock-data";
import { Plus, Gift } from "lucide-react";

export const Route = createFileRoute("/app/premios")({
  head: () => ({ meta: [{ title: "Prêmios — Loopin" }] }),
  component: PremiosPage,
});

function PremiosPage() {
  return (
    <>
      <TopBar title="Prêmios" subtitle="Catálogo de recompensas que seus clientes podem resgatar." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Catálogo de prêmios"
          description="Defina prêmios resgatáveis por pontos. Clientes resgatam direto pela Wallet."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Plus className="size-4" /> Novo prêmio
            </button>
          }
        />

        {rewards.length === 0 ? (
          <EmptyState icon={Gift} title="Nenhum prêmio cadastrado" description="Crie prêmios resgatáveis por pontos para incentivar visitas e fidelidade." />
        ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rewards.map((r) => (
            <div key={r.id} className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-white/5 to-transparent grid place-items-center text-6xl mb-4">
                {r.image}
              </div>
              <div className="flex items-center gap-2 text-xs text-accent-orange font-semibold mb-2">
                <Gift className="size-3.5" />
                {r.cost} pontos
              </div>
              <h3 className="text-white font-semibold">{r.name}</h3>
              <p className="text-xs text-slate-500 mt-2">{r.redeemed} resgatados este mês</p>
            </div>
          ))}
        </div>
        )}
      </div>
    </>
  );
}
