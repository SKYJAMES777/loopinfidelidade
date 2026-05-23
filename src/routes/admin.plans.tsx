import { createFileRoute } from "@tanstack/react-router";
import { adminPlans } from "@/lib/admin-mock";
import { Check } from "lucide-react";

export const Route = createFileRoute("/admin/plans")({
  head: () => ({ meta: [{ title: "Planos — Loopin Admin" }] }),
  component: AdminPlans,
});

function AdminPlans() {
  return (
    <div className="p-4 sm:p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Planos da plataforma</h1>
        <p className="text-sm text-slate-400 mt-1">Defina limites, preços e configure planos disponíveis para os lojistas.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {adminPlans.map((p) => (
          <div key={p.name} className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center justify-between">
              <h3 className="text-white text-lg font-semibold">{p.name}</h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-accent-neon/15 text-accent-neon">{p.active} ativos</span>
            </div>
            <p className="text-sm text-slate-400 mt-1">{p.cards.toLocaleString("pt-BR")} cartões / mês</p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-white">R$ {p.price}</span>
              <span className="text-sm text-slate-500">/mês</span>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-slate-300">
              {["Wallet ilimitada", "CRM completo", "WhatsApp + Push", "Suporte premium"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="size-3.5 text-accent-neon" strokeWidth={3} /> {f}
                </li>
              ))}
            </ul>
            <button className="mt-5 w-full py-2.5 rounded-full border border-white/10 text-sm text-white hover:bg-white/5 transition">
              Editar plano
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}