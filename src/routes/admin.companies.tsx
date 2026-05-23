import { createFileRoute } from "@tanstack/react-router";
import { Search, Building2, Plus } from "lucide-react";
import { companies } from "@/lib/admin-mock";
import { EmptyState } from "@/components/loopin/EmptyState";

export const Route = createFileRoute("/admin/companies")({
  head: () => ({ meta: [{ title: "Estabelecimentos — Loopin Admin" }] }),
  component: AdminCompanies,
});

function AdminCompanies() {
  return (
    <div className="p-10 space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Estabelecimentos</h1>
          <p className="text-sm text-slate-400 mt-1">{companies.length} contas cadastradas no Loopin.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.04] border border-white/5 rounded-full text-sm w-72">
            <Search className="size-4 text-slate-500" />
            <input className="bg-transparent outline-none flex-1 placeholder:text-slate-500 text-slate-200" placeholder="Buscar lojista..." />
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
            <Plus className="size-4" /> Novo estabelecimento
          </button>
        </div>
      </div>

      {companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Nenhum estabelecimento cadastrado ainda."
          description="Cadastre o primeiro lojista para começar a operar a plataforma."
        />
      ) : (
      <div className="rounded-3xl border border-white/5 bg-white/[0.03] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-slate-500">
            <tr>
              <th className="text-left p-4">Estabelecimento</th>
              <th className="text-left p-4">Plano</th>
              <th className="text-left p-4">Cartões</th>
              <th className="text-left p-4">MRR</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Criado</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c) => (
              <tr key={c.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-lg bg-gradient-brand grid place-items-center">
                      <Building2 className="size-4 text-white" />
                    </div>
                    <div>
                      <div className="text-white font-medium">{c.name}</div>
                      <div className="text-[11px] text-slate-500">{c.owner} · {c.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-300">{c.plan}</td>
                <td className="p-4 text-slate-300">{c.cards}/{c.maxCards}</td>
                <td className="p-4 text-accent-neon font-semibold">R$ {c.mrr}</td>
                <td className="p-4">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    c.status === "active" ? "bg-accent-neon/15 text-accent-neon" :
                    c.status === "trial" ? "bg-accent-blue/15 text-accent-blue" :
                    "bg-red-500/15 text-red-400"
                  }`}>{c.status}</span>
                </td>
                <td className="p-4 text-slate-500 text-xs">{c.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}