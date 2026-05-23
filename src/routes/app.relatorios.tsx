import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Line, LineChart } from "recharts";
import { Download } from "lucide-react";

export const Route = createFileRoute("/app/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — Loopin" }] }),
  component: RelatoriosPage,
});

const monthly = [
  { m: "Jan", vendas: 28, clientes: 120 },
  { m: "Fev", vendas: 32, clientes: 148 },
  { m: "Mar", vendas: 38, clientes: 190 },
  { m: "Abr", vendas: 35, clientes: 210 },
  { m: "Mai", vendas: 42, clientes: 252 },
  { m: "Jun", vendas: 48, clientes: 298 },
];

function RelatoriosPage() {
  return (
    <>
      <TopBar title="Relatórios" subtitle="Exporte relatórios e veja a evolução do seu programa." />
      <div className="p-10 space-y-8">
        <PageHeader
          title="Análises detalhadas"
          description="Vendas, ticket médio, retenção, categorias e cashback ao longo do tempo."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Download className="size-4" /> Exportar CSV
            </button>
          }
        />

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
            <h3 className="text-white font-semibold mb-6">Vendas mensais (R$ mil)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="m" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#0b1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="vendas" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
            <h3 className="text-white font-semibold mb-6">Crescimento de clientes</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="m" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#0b1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="clientes" stroke="#22c55e" strokeWidth={2.5} dot={{ fill: "#22c55e", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
