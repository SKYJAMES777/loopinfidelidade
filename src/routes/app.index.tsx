import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";
import { Users, ShoppingBag, Receipt, Repeat, Wallet, Sparkles, ArrowUpRight } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { KpiCard } from "@/components/loopin/KpiCard";
import { WalletCard } from "@/components/loopin/WalletCard";
import { customers, retentionData, categoriesData, campaigns } from "@/lib/mock-data";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard — Loopin" }] }),
  component: Dashboard,
});

function Dashboard() {
  const recent = customers.slice(0, 5);

  return (
    <>
      <TopBar title="Bom dia, Café Estelar" subtitle="Sua retenção aumentou 12% esta semana." />

      <div className="p-10 space-y-10">
        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <KpiCard label="Clientes ativos" value="1.284" delta="↑ 12.4%" hint="vs mês anterior" icon={Users} delay={0} />
          <KpiCard label="Vendas do mês" value="R$ 42.850" delta="↑ 8.2%" hint="meta R$ 50k" icon={ShoppingBag} delay={0.05} />
          <KpiCard label="Ticket médio" value="R$ 184,20" delta="↑ 4.1%" deltaTone="blue" hint="estável" icon={Receipt} delay={0.1} />
          <KpiCard label="Frequência de retorno" value="2.4x" delta="↑ 0.3" deltaTone="orange" hint="por mês" icon={Repeat} delay={0.15} />
          <KpiCard label="Cashback gerado" value="R$ 3.120" hint="5.200 pts ativos" icon={Wallet} delay={0.2} />
          <KpiCard label="Pontos distribuídos" value="84.9k" delta="+ 4.1k" hint="hoje" icon={Sparkles} delay={0.25} />
          <KpiCard label="Campanhas convertidas" value="186" delta="↑ 18%" hint="esta semana" icon={ArrowUpRight} delay={0.3} />
          <KpiCard label="Categorias top" value="Café" hint="42% das compras" icon={Sparkles} delay={0.35} deltaTone="muted" />
        </div>

        {/* Chart + Wallet */}
        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2 p-7 rounded-[28px] bg-white/[0.03] border border-white/5"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">Frequência de retorno</h3>
                <p className="text-xs text-slate-500 mt-0.5">Últimos 7 dias</p>
              </div>
              <div className="flex gap-1.5">
                {["7D", "30D", "12M"].map((t, i) => (
                  <button key={t} className={"px-3 py-1.5 rounded-lg text-xs font-medium transition " + (i === 0 ? "bg-white/10 text-white" : "bg-white/[0.03] text-slate-400 hover:text-white")}>{t}</button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={retentionData} margin={{ left: -20 }}>
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#0b1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2.5} fill="url(#blueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-4"
          >
            <div className="max-w-xs mx-auto w-full">
              <WalletCard />
            </div>
            <button className="w-full py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition text-sm font-medium text-white">
              Personalizar Wallet
            </button>
          </motion.div>
        </div>

        {/* Categories + Campaigns */}
        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="p-7 rounded-[28px] bg-white/[0.03] border border-white/5"
          >
            <h3 className="text-lg font-semibold text-white mb-6">Categorias mais consumidas</h3>
            <div className="grid grid-cols-[1fr_auto] gap-8 items-center">
              <div className="space-y-3">
                {categoriesData.map((c) => (
                  <div key={c.name} className="flex items-center gap-3">
                    <div className="size-2.5 rounded-sm" style={{ background: c.color }} />
                    <span className="text-sm text-slate-300 flex-1">{c.name}</span>
                    <span className="text-sm text-white font-semibold">{c.value}%</span>
                  </div>
                ))}
              </div>
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={categoriesData} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
                    {categoriesData.map((c) => <Cell key={c.name} fill={c.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="p-7 rounded-[28px] bg-white/[0.03] border border-white/5"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Campanhas ativas</h3>
              <a className="text-xs text-accent-blue hover:underline" href="#">Ver todas</a>
            </div>
            <div className="space-y-3">
              {campaigns.slice(0, 3).map((k) => (
                <div key={k.id} className="p-4 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-accent-blue bg-accent-blue/10 px-2 py-0.5 rounded">
                      {k.channel}
                    </span>
                    <span className={"text-[10px] font-semibold uppercase tracking-wider " + (k.status === "Ativa" ? "text-accent-neon" : k.status === "Agendada" ? "text-accent-blue" : "text-slate-500")}>
                      {k.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-white">{k.title}</h4>
                  <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-400">
                    <span>{k.reach.toLocaleString("pt-BR")} envios</span>
                    {k.conversion > 0 && <span className="text-accent-neon font-semibold">{k.conversion}% conversão</span>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent customers */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Clientes recentes</h3>
            <a className="text-xs text-accent-blue hover:underline" href="/app/clientes">Ver todos</a>
          </div>
          <div className="rounded-[28px] bg-white/[0.03] border border-white/5 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="px-7 py-4 font-semibold">Cliente</th>
                  <th className="px-7 py-4 font-semibold">Categoria</th>
                  <th className="px-7 py-4 font-semibold">Última compra</th>
                  <th className="px-7 py-4 font-semibold text-right">Pontos</th>
                  <th className="px-7 py-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recent.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition">
                    <td className="px-7 py-4">
                      <div className="flex items-center gap-3">
                        <div className={"size-9 rounded-full grid place-items-center font-bold text-xs " + ({
                          blue: "bg-accent-blue/15 text-accent-blue",
                          orange: "bg-accent-orange/15 text-accent-orange",
                          neon: "bg-accent-neon/15 text-accent-neon",
                          violet: "bg-violet-500/15 text-violet-400",
                        }[c.color])}>{c.initials}</div>
                        <div>
                          <div className="font-medium text-white">{c.name}</div>
                          <div className="text-xs text-slate-500">{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-7 py-4">
                      <span className="px-2.5 py-1 rounded-full bg-white/5 text-xs text-slate-300">{c.category}</span>
                    </td>
                    <td className="px-7 py-4 text-slate-400">{c.lastVisit}</td>
                    <td className="px-7 py-4 text-right text-white font-semibold">{c.points.toLocaleString("pt-BR")} pts</td>
                    <td className="px-7 py-4 text-right">
                      {c.status === "vip" ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-accent-orange/15 text-accent-orange px-2 py-1 rounded-full">VIP</span>
                      ) : c.status === "active" ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-accent-neon/10 text-accent-neon px-2 py-1 rounded-full">Ativo</span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-white/5 text-slate-400 px-2 py-1 rounded-full">Inativo</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
