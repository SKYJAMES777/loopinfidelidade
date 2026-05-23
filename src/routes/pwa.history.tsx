import { createFileRoute } from "@tanstack/react-router";
import { customerHistory } from "@/lib/pwa-mock";
import { Clock } from "lucide-react";
import { EmptyState } from "@/components/loopin/EmptyState";

export const Route = createFileRoute("/pwa/history")({
  head: () => ({ meta: [{ title: "Histórico — Loopin" }] }),
  component: PwaHistory,
});

function PwaHistory() {
  return (
    <div className="px-5 pt-10 space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-widest text-accent-blue font-semibold">Atividade</p>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Histórico</h1>
      </header>
      {customerHistory.length === 0 ? (
        <EmptyState icon={Clock} title="Sem atividade ainda" description="Seu histórico de compras, cashback e resgates aparecerá aqui." />
      ) : (
      <div className="rounded-2xl bg-white/[0.03] border border-white/5 divide-y divide-white/5">
        {customerHistory.map((h) => (
          <div key={h.id} className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-white font-medium">{h.brand}</div>
              <div className="text-[11px] text-slate-500">{h.action} · {h.time}</div>
            </div>
            <div className="text-sm font-semibold text-accent-neon">{h.value}</div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}