import { createFileRoute } from "@tanstack/react-router";
import { customerRewards } from "@/lib/pwa-mock";
import { Gift } from "lucide-react";
import { EmptyState } from "@/components/loopin/EmptyState";

export const Route = createFileRoute("/pwa/rewards")({
  head: () => ({ meta: [{ title: "Prêmios — Loopin" }] }),
  component: PwaRewards,
});

function PwaRewards() {
  return (
    <div className="px-5 pt-10 space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-widest text-accent-neon font-semibold">Prêmios disponíveis</p>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Troque seus pontos</h1>
      </header>
      {customerRewards.length === 0 ? (
        <EmptyState icon={Gift} title="Nenhum prêmio disponível" description="Adicione um cartão fidelidade para ver os prêmios que você pode resgatar." />
      ) : (
      <div className="grid grid-cols-2 gap-3">
        {customerRewards.map((r) => (
          <article key={r.id} className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="text-3xl">{r.emoji}</div>
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mt-3">{r.brand}</div>
            <div className="text-sm font-semibold text-white mt-0.5">{r.name}</div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-accent-orange font-bold">{r.cost} pts</span>
              <button className="text-[11px] px-2.5 py-1 rounded-full bg-white text-space-950 font-semibold">Resgatar</button>
            </div>
          </article>
        ))}
      </div>
      )}
    </div>
  );
}