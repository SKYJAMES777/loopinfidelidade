import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Filter, UserPlus, X } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { EmptyState } from "@/components/loopin/EmptyState";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMyCustomers, enrollCustomerByOwner } from "@/lib/enrollment.functions";

export const Route = createFileRoute("/app/clientes")({
  ssr: false,
  head: () => ({ meta: [{ title: "Clientes — Loopin" }] }),
  component: ClientesPage,
});

function ClientesPage() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const list = useServerFn(listMyCustomers);
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["my-customers"],
    queryFn: () => list(),
  });
  const filtered = rows.filter((c) =>
    c.name.toLowerCase().includes(q.toLowerCase()) ||
    (c.cpf ?? "").includes(q.replace(/\D/g, "")) ||
    (c.email ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <TopBar title="Clientes" subtitle="Gerencie sua base de clientes e wallets ativas." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Base de clientes"
          description={`${rows.length} de 1.000 cartões ativos no seu plano.`}
          action={
            <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <UserPlus className="size-4" /> Novo cliente
            </button>
          }
        />

        <div className="rounded-3xl bg-white/[0.03] border border-white/5 p-5">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-slate-400">Utilização do plano</div>
            <div className="text-xs text-white font-semibold">{rows.length} / 1.000</div>
          </div>
          <div className="h-2 bg-space-950 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-accent-blue via-accent-orange to-accent-neon transition-all" style={{ width: `${Math.min(100, (rows.length / 1000) * 100)}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white/[0.04] border border-white/10 rounded-full flex-1 max-w-md">
            <Search className="size-4 text-slate-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome, CPF ou e-mail" className="bg-transparent outline-none flex-1 text-sm text-white placeholder:text-slate-500" />
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/10 rounded-full text-sm text-slate-300 hover:bg-white/5 transition">
            <Filter className="size-4" /> Filtros
          </button>
        </div>

        {isLoading ? (
          <div className="text-sm text-slate-400">Carregando…</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="Nenhum cliente cadastrado"
            description="Cadastre seu primeiro cliente para começar a emitir cartões e ativar campanhas."
          />
        ) : (
        <div className="rounded-[28px] bg-white/[0.03] border border-white/5 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-[10px] uppercase tracking-widest text-slate-500">
                <th className="px-7 py-4 font-semibold">Cliente</th>
                <th className="px-7 py-4 font-semibold text-right">Visitas</th>
                <th className="px-7 py-4 font-semibold text-right">Pontos</th>
                <th className="px-7 py-4 font-semibold text-right">Cadastro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02] transition">
                  <td className="px-7 py-4">
                    <div className="flex items-center gap-3">
                      <div className="size-9 rounded-full grid place-items-center font-bold text-xs bg-accent-blue/15 text-accent-blue">
                        {c.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.email ?? c.cpf ?? "—"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-7 py-4 text-right text-slate-300">{c.visits}</td>
                  <td className="px-7 py-4 text-right text-white font-semibold">{c.points.toLocaleString("pt-BR")}</td>
                  <td className="px-7 py-4 text-right text-slate-400 text-xs">
                    {new Date(c.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
      {open && <NewCustomerModal onClose={() => setOpen(false)} onCreated={() => qc.invalidateQueries({ queryKey: ["my-customers"] })} />}
    </>
  );
}

function NewCustomerModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const enroll = useServerFn(enrollCustomerByOwner);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const r = await enroll({ data: { name: name.trim(), cpf: cpf.trim(), email: email.trim() } });
      toast.success("Cliente cadastrado", { description: `${r.customerName} foi adicionado(a) ao CRM.` });
      onCreated();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Falha ao cadastrar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-space-900 border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Novo cliente</h3>
          <button type="button" onClick={onClose} className="size-8 grid place-items-center rounded-full hover:bg-white/5 text-slate-400">
            <X className="size-4" />
          </button>
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">Nome completo</label>
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
            placeholder="Nome do cliente" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">CPF</label>
          <input required inputMode="numeric" maxLength={14} value={cpf} onChange={(e) => setCpf(maskCpfCrm(e.target.value))}
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
            placeholder="000.000.000-00" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">E-mail</label>
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
            placeholder="cliente@email.com" />
        </div>
        <button type="submit" disabled={loading} className="w-full py-3 rounded-full bg-white text-space-950 font-semibold hover:bg-slate-200 disabled:opacity-50 transition">
          {loading ? "Salvando…" : "Cadastrar cliente"}
        </button>
      </form>
    </div>
  );
}

function maskCpfCrm(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}
