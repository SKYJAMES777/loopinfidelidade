import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, ShoppingBag, Receipt, Repeat, Wallet, Sparkles, ArrowUpRight, Megaphone, Palette, UserPlus, BarChart3 } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { KpiCard } from "@/components/loopin/KpiCard";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard — Loopin" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const tenant = user?.tenant ?? "seu estabelecimento";
  return (
    <>
      <TopBar title={`Bem-vindo, ${tenant}`} subtitle="Comece configurando seu cartão e cadastrando clientes." />

      <div className="p-10 space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <KpiCard label="Clientes ativos" value="0" hint="sem cadastros" icon={Users} delay={0} />
          <KpiCard label="Vendas do mês" value="R$ 0,00" hint="sem movimentação" icon={ShoppingBag} delay={0.05} />
          <KpiCard label="Ticket médio" value="R$ 0,00" hint="aguardando dados" icon={Receipt} delay={0.1} />
          <KpiCard label="Frequência de retorno" value="0x" hint="sem histórico" icon={Repeat} delay={0.15} />
          <KpiCard label="Cashback gerado" value="R$ 0,00" hint="0 pts ativos" icon={Wallet} delay={0.2} />
          <KpiCard label="Pontos distribuídos" value="0" hint="hoje" icon={Sparkles} delay={0.25} />
          <KpiCard label="Campanhas convertidas" value="0" hint="esta semana" icon={ArrowUpRight} delay={0.3} />
          <KpiCard label="Categorias top" value="—" hint="cadastre categorias" icon={Sparkles} delay={0.35} deltaTone="muted" />
        </div>

        {/* Onboarding — primeiros passos */}
        <section className="rounded-[28px] border border-white/5 bg-white/[0.03] p-8">
          <div className="flex items-start justify-between gap-6 flex-wrap mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-accent-orange font-semibold">Primeiros passos</p>
              <h2 className="text-xl font-semibold text-white mt-2">Configure sua operação em minutos</h2>
              <p className="text-sm text-slate-400 mt-1">Sua conta está limpa. Comece pelos passos abaixo para ativar o programa de fidelidade.</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Palette, title: "Personalize seu cartão", desc: "Logo, cores e identidade da sua marca.", to: "/app/personalizar", cta: "Personalizar" },
              { icon: UserPlus, title: "Cadastre clientes", desc: "Importe sua base ou cadastre o primeiro cliente.", to: "/app/clientes", cta: "Adicionar" },
              { icon: Megaphone, title: "Crie uma campanha", desc: "Push, WhatsApp ou Wallet para reengajar.", to: "/app/campanhas", cta: "Criar" },
              { icon: BarChart3, title: "Acompanhe relatórios", desc: "Vendas, retenção e cashback em tempo real.", to: "/app/relatorios", cta: "Abrir" },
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
