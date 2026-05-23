import { createFileRoute } from "@tanstack/react-router";
import { adminInvoices } from "@/lib/admin-mock";
import { Receipt } from "lucide-react";
import { EmptyState } from "@/components/loopin/EmptyState";

export const Route = createFileRoute("/admin/billing")({
  head: () => ({ meta: [{ title: "Cobranças — Loopin Admin" }] }),
  component: AdminBilling,
});

function AdminBilling() {
  const total = adminInvoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0);
  const pending = adminInvoices.filter((i) => i.status === "pending").reduce((s, i) => s + i.amount, 0);
  const failed = adminInvoices.filter((i) => i.status === "failed").reduce((s, i) => s + i.amount, 0);

  return (
    <div className="p-4 sm:p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Cobranças</h1>
        <p className="text-sm text-slate-400 mt-1">Acompanhe faturas, pagamentos e inadimplência da plataforma.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { l: "Recebido", v: total, c: "text-accent-neon" },
          { l: "Pendente", v: pending, c: "text-accent-orange" },
          { l: "Falhou", v: failed, c: "text-red-400" },
        ].map((s) => (
          <div key={s.l} className="p-5 rounded-3xl bg-white/[0.03] border border-white/5">
            <div className="text-xs text-slate-400">{s.l}</div>
            <div className={`text-2xl font-bold ${s.c} mt-2`}>R$ {s.v.toLocaleString("pt-BR")}</div>
          </div>
        ))}
      </div>

      {adminInvoices.length === 0 ? (
        <EmptyState icon={Receipt} title="Nenhuma fatura emitida" description="As cobranças aparecerão aqui assim que os estabelecimentos forem ativados." />
      ) : (
      <div className="rounded-3xl border border-white/5 bg-white/[0.03] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-slate-500">
            <tr>
              <th className="text-left p-4">Fatura</th>
              <th className="text-left p-4">Estabelecimento</th>
              <th className="text-left p-4">Plano</th>
              <th className="text-left p-4">Valor</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Data</th>
            </tr>
          </thead>
          <tbody>
            {adminInvoices.map((i) => (
              <tr key={i.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                <td className="p-4 text-slate-300 font-mono text-xs">{i.id}</td>
                <td className="p-4 text-white">{i.company}</td>
                <td className="p-4 text-slate-300">{i.plan}</td>
                <td className="p-4 text-white font-semibold">R$ {i.amount}</td>
                <td className="p-4">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    i.status === "paid" ? "bg-accent-neon/15 text-accent-neon" :
                    i.status === "pending" ? "bg-accent-orange/15 text-accent-orange" :
                    "bg-red-500/15 text-red-400"
                  }`}>{i.status}</span>
                </td>
                <td className="p-4 text-slate-500 text-xs">{i.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}