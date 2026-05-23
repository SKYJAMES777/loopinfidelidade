import { createFileRoute } from "@tanstack/react-router";
import { Building2, DollarSign, CreditCard, TrendingUp, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { companies, adminInvoices } from "@/lib/admin-mock";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Loopin Admin" }] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const totalMRR = companies.reduce((s, c) => s + c.mrr, 0);
  const activeCards = companies.reduce((s, c) => s + c.cards, 0);
  const active = companies.filter((c) => c.status === "active").length;

  const kpis = [
    { l: "Estabelecimentos", v: companies.length, sub: `${active} ativos`, icon: Building2, color: "text-accent-blue" },
    { l: "MRR Global", v: `R$ ${totalMRR.toLocaleString("pt-BR")}`, sub: "sem faturas no período", icon: DollarSign, color: "text-accent-neon" },
    { l: "Cartões ativos", v: activeCards.toLocaleString("pt-BR"), sub: "em todas as bases", icon: CreditCard, color: "text-accent-orange" },
    { l: "Crescimento", v: "0%", sub: "novos lojistas / mês", icon: TrendingUp, color: "text-accent-blue" },
  ];

  const hasCompanies = companies.length > 0;

  return (
    <div className="p-4 sm:p-6 lg:p-10 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-accent-orange font-semibold mb-2">Super Admin</p>
        <h1 className="text-3xl font-bold text-white tracking-tight">Visão global da plataforma</h1>
        <p className="text-sm text-slate-400 mt-1">Monitore todos os estabelecimentos, planos e cobranças do ecossistema Loopin.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.l} className="p-5 rounded-3xl bg-white/[0.03] border border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">{k.l}</span>
                <Icon className={`size-4 ${k.color}`} />
              </div>
              <div className="text-2xl font-bold text-white mt-2">{k.v}</div>
              <div className="text-[11px] text-slate-500 mt-1">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {!hasCompanies ? (
        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-14 text-center">
          <div className="size-14 rounded-2xl bg-white/5 grid place-items-center mx-auto mb-5">
            <Building2 className="size-6 text-accent-orange" />
          </div>
          <h2 className="text-white font-semibold text-lg">Nenhum estabelecimento cadastrado ainda.</h2>
          <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
            Crie o primeiro estabelecimento para começar a operar a plataforma Loopin e emitir cartões fidelidade.
          </p>
          <Link
            to="/admin/companies"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition"
          >
            <Plus className="size-4" /> Criar Primeiro Estabelecimento
          </Link>
        </div>
      ) : (
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
          <h3 className="text-white font-semibold mb-4">Top estabelecimentos por MRR</h3>
          <div className="space-y-3">
            {[...companies].sort((a, b) => b.mrr - a.mrr).slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-white">{c.name}</div>
                  <div className="text-[11px] text-slate-500">{c.plan} · {c.cards}/{c.maxCards} cartões</div>
                </div>
                <div className="text-sm font-semibold text-accent-neon">R$ {c.mrr}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
          <h3 className="text-white font-semibold mb-4">Últimas faturas</h3>
          <div className="space-y-3">
            {adminInvoices.slice(0, 5).map((i) => (
              <div key={i.id} className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-white">{i.company}</div>
                  <div className="text-[11px] text-slate-500">{i.id} · {i.date}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-white">R$ {i.amount}</span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    i.status === "paid" ? "bg-accent-neon/15 text-accent-neon" :
                    i.status === "pending" ? "bg-accent-orange/15 text-accent-orange" :
                    "bg-red-500/15 text-red-400"
                  }`}>{i.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}