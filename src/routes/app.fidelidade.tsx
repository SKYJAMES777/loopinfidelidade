import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Sparkles, Trophy, Coins } from "lucide-react";

export const Route = createFileRoute("/app/fidelidade")({
  head: () => ({ meta: [{ title: "Fidelidade — Loopin" }] }),
  component: FidelidadePage,
});

const tiers = [
  { name: "Bronze", min: 0, mult: "1x", color: "bg-amber-700/40 text-amber-300" },
  { name: "Prata", min: 500, mult: "1.5x", color: "bg-slate-400/30 text-slate-200" },
  { name: "Ouro", min: 2000, mult: "2x", color: "bg-yellow-500/30 text-yellow-300" },
  { name: "VIP", min: 5000, mult: "3x", color: "bg-accent-orange/20 text-accent-orange" },
];

function FidelidadePage() {
  return (
    <>
      <TopBar title="Fidelidade" subtitle="Regras de pontuação, cashback e níveis VIP." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader title="Programa de fidelidade" description="Configure quantos pontos cada real gasto gera, taxas de cashback e níveis dos seus clientes." />

        <div className="grid md:grid-cols-3 gap-5">
          {[
            { i: Coins, l: "Pontos por R$ 1,00", v: "1 pt", desc: "Valor base creditado por real gasto" },
            { i: Sparkles, l: "Cashback padrão", v: "5%", desc: "Devolvido automaticamente na Wallet" },
            { i: Trophy, l: "Validade dos pontos", v: "12 meses", desc: "A partir da última compra" },
          ].map((s) => {
            const Icon = s.i;
            return (
              <div key={s.l} className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
                <div className="size-10 rounded-xl bg-accent-blue/10 grid place-items-center mb-4">
                  <Icon className="size-5 text-accent-blue" />
                </div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500">{s.l}</div>
                <div className="text-2xl font-bold text-white mt-1">{s.v}</div>
                <div className="text-xs text-slate-400 mt-2">{s.desc}</div>
              </div>
            );
          })}
        </div>

        <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
          <h3 className="text-white font-semibold mb-6">Níveis VIP</h3>
          <div className="grid md:grid-cols-4 gap-4">
            {tiers.map((t) => (
              <div key={t.name} className="p-5 rounded-2xl border border-white/5 bg-white/[0.02]">
                <span className={"text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full " + t.color}>{t.name}</span>
                <div className="mt-4 text-2xl font-bold text-white">{t.mult}</div>
                <div className="text-xs text-slate-400 mt-1">multiplicador de pontos</div>
                <div className="mt-4 text-[11px] text-slate-500 uppercase tracking-widest">A partir de</div>
                <div className="text-sm text-white font-semibold">{t.min.toLocaleString("pt-BR")} pts</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
