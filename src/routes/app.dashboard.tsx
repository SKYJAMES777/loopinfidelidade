import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Users, Sparkles, Ticket, CheckCircle2, Clock, Megaphone, Palette, UserPlus, BarChart3, TrendingUp, Gift } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { KpiCard } from "@/components/loopin/KpiCard";
import { useAuth } from "@/lib/auth";
import { getDashboardKpis, type DashboardKpis } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/app/dashboard")({
  ssr: false,
  head: () => ({ meta: [{ title: "Dashboard — Loopin" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, loading, initialized } = useAuth();
  const fetchKpis = useServerFn(getDashboardKpis);
  const [k, setK] = useState<DashboardKpis | null>(null);
  const [authError, setAuthError] = useState(false);
  const authReady = initialized && !loading && !!user;
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    fetchKpis()
      .then((data) => { if (!cancelled) { setK(data); setAuthError(false); } })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (/unauthorized|401/i.test(msg)) setAuthError(true);
        setK(null);
      });
    return () => { cancelled = true; };
  }, [authReady, fetchKpis]);
  const tenant = user?.tenant ?? "seu estabelecimento";
  const pct = k ? (k.utilizationRate * 100).toFixed(0) : "0";

  if (!authReady) {
    return (
      <div className="min-h-[60vh] grid place-items-center text-sm text-slate-300">
        Carregando painel...
      </div>
    );
  }

  return (
    <>
      <TopBar title={`Bem-vindo, ${tenant}`} subtitle="Visão geral do programa de fidelidade." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-10">
        {authError && (
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 text-amber-200 text-sm p-4">
            Sua sessão expirou. Por favor, faça login novamente.
          </div>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <KpiCard label="Clientes cadastrados" value={String(k?.totalCustomers ?? 0)} hint="base total" icon={Users} delay={0} />
          <KpiCard label="Pontos distribuídos" value={String(k?.pointsDistributed ?? 0)} hint="acumulado" icon={Sparkles} delay={0.05} />
          <KpiCard label="Pontos resgatados" value={String(k?.pointsRedeemed ?? 0)} hint="trocados por prêmios" icon={Gift} delay={0.1} />
          <KpiCard label="Vouchers emitidos" value={String(k?.vouchersIssued ?? 0)} hint="resgates feitos" icon={Ticket} delay={0.15} />
          <KpiCard label="Vouchers utilizados" value={String(k?.vouchersUsed ?? 0)} hint="validados no caixa" icon={CheckCircle2} delay={0.2} />
          <KpiCard label="Vouchers expirados" value={String(k?.vouchersExpired ?? 0)} hint="sem uso" icon={Clock} delay={0.25} />
          <KpiCard label="Taxa de utilização" value={`${pct}%`} hint="usados / emitidos" icon={TrendingUp} delay={0.3} />
          <KpiCard label="Prêmio mais resgatado" value={k?.topRewards[0]?.name ?? "—"} hint={k?.topRewards[0] ? `${k.topRewards[0].count} resgates` : "sem resgates"} icon={Gift} delay={0.35} deltaTone="muted" />
        </div>

        {k && k.topRewards.length > 0 && (
          <section className="rounded-[28px] border border-white/5 bg-white/[0.03] p-8">
            <h2 className="text-lg font-semibold text-white mb-4">Top prêmios resgatados</h2>
            <div className="space-y-3">
              {k.topRewards.map((r) => (
                <div key={r.name} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                  <span className="text-sm text-white">{r.name}</span>
                  <span className="text-sm text-accent-orange font-semibold">{r.count} resgates</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-[28px] border border-white/5 bg-white/[0.03] p-8">
          <div className="mb-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-accent-orange font-semibold">Primeiros passos</p>
            <h2 className="text-xl font-semibold text-white mt-2">Configure sua operação em minutos</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Palette, title: "Personalize", desc: "Logo, cores, identidade.", to: "/app/personalizar", cta: "Personalizar" },
              { icon: UserPlus, title: "Clientes", desc: "Cadastre seu primeiro cliente.", to: "/app/clientes", cta: "Adicionar" },
              { icon: Gift, title: "Prêmios", desc: "Catálogo de recompensas.", to: "/app/premios", cta: "Criar" },
              { icon: Megaphone, title: "Campanhas", desc: "Push e geocerca.", to: "/app/campanhas", cta: "Abrir" },
              { icon: BarChart3, title: "Relatórios", desc: "Vendas e retenção.", to: "/app/relatorios", cta: "Ver" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <Link key={s.title} to={s.to} className="group p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/15 hover:bg-white/[0.04] transition">
                  <div className="size-10 rounded-xl bg-white/5 grid place-items-center mb-4">
                    <Icon className="size-4 text-accent-blue" />
                  </div>
                  <h3 className="text-white font-semibold text-sm">{s.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{s.desc}</p>
                  <span className="text-xs text-accent-orange font-semibold mt-3 inline-block group-hover:underline">{s.cta} →</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}