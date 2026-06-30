import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Search, Filter, UserPlus, X, Pencil, Trash2, Power, QrCode as QrIcon, Share2, Printer, CreditCard } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { EmptyState } from "@/components/loopin/EmptyState";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  listMyCustomers,
  enrollCustomerByOwner,
  getCustomerDetails,
  updateCustomer,
  setCustomerEnabled,
  deleteCustomer,
  type CustomerDetails,
} from "@/lib/enrollment.functions";
import QRCode from "qrcode";
import { WalletCard } from "@/components/loopin/WalletCard";

export const Route = createFileRoute("/app/clientes")({
  ssr: false,
  head: () => ({ meta: [{ title: "Clientes — Loopin" }] }),
  component: ClientesPage,
});

function ClientesPage() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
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
                <th className="px-7 py-4 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02] transition cursor-pointer"
                  onClick={() => setSelectedId(c.id)}>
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
                  <td className="px-7 py-4 text-right">
                    <button onClick={(e) => { e.stopPropagation(); setSelectedId(c.id); }}
                      className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10">
                      Ver detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
      {open && <NewCustomerModal onClose={() => setOpen(false)} onCreated={() => qc.invalidateQueries({ queryKey: ["my-customers"] })} />}
      {selectedId && (
        <CustomerDetailsDrawer
          cardId={selectedId}
          onClose={() => setSelectedId(null)}
          onChanged={() => qc.invalidateQueries({ queryKey: ["my-customers"] })}
        />
      )}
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

// ============================================================================
// Detalhes do cliente — drawer lateral
// ============================================================================

function CustomerDetailsDrawer({ cardId, onClose, onChanged }:
  { cardId: string; onClose: () => void; onChanged: () => void }) {
  const getDetails = useServerFn(getCustomerDetails);
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["customer-details", cardId],
    queryFn: () => getDetails({ data: { cardId } }),
  });
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<"info" | "qr" | "wallet" | "history">("info");

  const refreshAll = () => {
    refetch();
    qc.invalidateQueries({ queryKey: ["my-customers"] });
    onChanged();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <aside className="relative ml-auto h-full w-full max-w-xl bg-space-900 border-l border-white/10 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-space-900/95 backdrop-blur border-b border-white/5">
          <div>
            <h3 className="text-lg font-semibold text-white">Detalhes do cliente</h3>
            <p className="text-xs text-slate-400">Cadastro completo e canais de fidelidade</p>
          </div>
          <button onClick={onClose} className="size-9 grid place-items-center rounded-full hover:bg-white/5 text-slate-400">
            <X className="size-4" />
          </button>
        </header>

        {isLoading || !data ? (
          <div className="p-6 text-sm text-slate-400">Carregando…</div>
        ) : editing ? (
          <EditCustomerForm customer={data} onCancel={() => setEditing(false)} onSaved={() => { setEditing(false); refreshAll(); }} />
        ) : (
          <div className="px-6 py-5 space-y-6">
            <div className="flex items-center gap-4">
              <div className="size-14 rounded-2xl grid place-items-center font-bold text-lg bg-accent-blue/15 text-accent-blue">
                {data.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="text-xl font-semibold text-white">{data.name}</div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <TierBadge tier={data.tier} />
                  <StatusBadge enabled={data.enabled} />
                </div>
              </div>
            </div>

            <nav className="flex gap-1 p-1 bg-white/[0.04] border border-white/5 rounded-full text-xs">
              {([
                ["info", "Informações"],
                ["qr", "QR Code"],
                ["wallet", "Wallet"],
                ["history", "Histórico"],
              ] as const).map(([k, label]) => (
                <button key={k} onClick={() => setTab(k)}
                  className={`flex-1 px-3 py-2 rounded-full transition ${tab === k ? "bg-white text-space-950 font-semibold" : "text-slate-300 hover:bg-white/5"}`}>
                  {label}
                </button>
              ))}
            </nav>

            {tab === "info" && <InfoPanel data={data} />}
            {tab === "qr" && <QrPanel data={data} />}
            {tab === "wallet" && <WalletPanel data={data} />}
            {tab === "history" && (
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
                Nenhum histórico encontrado.
              </div>
            )}

            <ActionsBar data={data} onEdit={() => setEditing(true)} onChanged={refreshAll} onClose={onClose} />
          </div>
        )}
      </aside>
    </div>
  );
}

function TierBadge({ tier }: { tier: CustomerDetails["tier"] }) {
  const map: Record<CustomerDetails["tier"], string> = {
    Bronze: "bg-amber-700/20 text-amber-300 border-amber-700/30",
    Prata: "bg-slate-400/15 text-slate-200 border-slate-400/30",
    Ouro: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
    Diamante: "bg-cyan-400/15 text-cyan-200 border-cyan-400/30",
  };
  return <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-widest border ${map[tier]}`}>{tier}</span>;
}

function StatusBadge({ enabled }: { enabled: boolean }) {
  return enabled
    ? <span className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-widest border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">Ativo</span>
    : <span className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-widest border bg-slate-500/20 text-slate-300 border-slate-500/30">Inativo</span>;
}

function InfoPanel({ data }: { data: CustomerDetails }) {
  const rows: Array<[string, string]> = [
    ["CPF", data.cpf ? maskCpfView(data.cpf) : "—"],
    ["E-mail", data.email ?? "—"],
    ["Telefone", data.phone ?? "—"],
    ["Cadastrado em", new Date(data.createdAt).toLocaleDateString("pt-BR")],
    ["Pontuação atual", data.points.toLocaleString("pt-BR")],
    ["Visitas", String(data.visits)],
    ["Última visita", data.lastVisitAt ? new Date(data.lastVisitAt).toLocaleString("pt-BR") : "—"],
  ];
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] divide-y divide-white/5">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="text-slate-400">{k}</span>
          <span className="text-white font-medium text-right">{v}</span>
        </div>
      ))}
    </div>
  );
}

function maskCpfView(cpf: string): string {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11) return cpf;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function QrPanel({ data }: { data: CustomerDetails }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const payload = data.customerCode ?? `LOOPIN:C:${data.id}`;

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, payload, { width: 240, margin: 1, color: { dark: "#020617", light: "#ffffff" } })
        .catch(() => undefined);
    }
  }, [payload]);

  const share = async () => {
    try {
      const dataUrl = await QRCode.toDataURL(payload, { width: 600, margin: 1 });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `qr-${data.name}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `QR de ${data.name}` });
      } else {
        const a = document.createElement("a"); a.href = dataUrl; a.download = file.name; a.click();
      }
    } catch (e) { toast.error("Falha ao compartilhar."); console.error(e); }
  };

  const print = async () => {
    const dataUrl = await QRCode.toDataURL(payload, { width: 600, margin: 2 });
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>QR ${data.name}</title></head><body style="display:grid;place-items:center;font-family:sans-serif;padding:24px"><h3>${data.name}</h3><img src="${dataUrl}" /><p>${payload}</p><script>window.onload=()=>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 space-y-4">
      <div className="grid place-items-center">
        <div className="bg-white p-3 rounded-2xl">
          <canvas ref={canvasRef} />
        </div>
      </div>
      <p className="text-center text-xs text-slate-500 break-all">{payload}</p>
      <div className="flex flex-wrap gap-2 justify-center">
        <button onClick={share} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200">
          <Share2 className="size-4" /> Compartilhar
        </button>
        <button onClick={print} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 text-sm text-slate-200 hover:bg-white/5">
          <Printer className="size-4" /> Imprimir
        </button>
      </div>
    </div>
  );
}

function WalletPanel({ data }: { data: CustomerDetails }) {
  const url = typeof window !== "undefined" ? `${window.location.origin}/card/${data.id}` : `/card/${data.id}`;
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `Wallet de ${data.name}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copiado.");
      }
    } catch (e) { console.error(e); }
  };
  return (
    <div className="space-y-3">
      <div className="max-w-xs mx-auto">
        <WalletCard name="Cartão Loopin" holder={data.name} points={`${data.points.toLocaleString("pt-BR")} pts`} tier={data.tier} />
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 text-sm text-slate-200 hover:bg-white/5">
          <CreditCard className="size-4" /> Abrir wallet
        </a>
        <button onClick={share} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200">
          <Share2 className="size-4" /> Compartilhar
        </button>
      </div>
    </div>
  );
}

function ActionsBar({ data, onEdit, onChanged, onClose }:
  { data: CustomerDetails; onEdit: () => void; onChanged: () => void; onClose: () => void }) {
  const toggle = useServerFn(setCustomerEnabled);
  const remove = useServerFn(deleteCustomer);
  const [busy, setBusy] = useState(false);

  const doToggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await toggle({ data: { cardId: data.id, enabled: !data.enabled } });
      toast.success(r.enabled ? "Cliente reativado." : "Cliente desativado.");
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao atualizar status.");
    } finally { setBusy(false); }
  };

  const doDelete = async () => {
    if (busy) return;
    if (data.hasMovements) {
      toast.error("Cliente possui movimentações. Use Desativar.");
      return;
    }
    if (!window.confirm(`Excluir ${data.name}? Esta ação é permanente.`)) return;
    setBusy(true);
    try {
      await remove({ data: { cardId: data.id } });
      toast.success("Cliente excluído.");
      onChanged();
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao excluir.");
    } finally { setBusy(false); }
  };

  return (
    <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
      <button onClick={onEdit} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200">
        <Pencil className="size-4" /> Editar
      </button>
      <button onClick={doToggle} disabled={busy} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 text-sm text-slate-200 hover:bg-white/5 disabled:opacity-50">
        <Power className="size-4" /> {data.enabled ? "Desativar" : "Reativar"}
      </button>
      <button onClick={doDelete} disabled={busy || data.hasMovements}
        title={data.hasMovements ? "Cliente possui movimentações. Desative-o em vez de excluir." : "Excluir cliente"}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed ml-auto">
        <Trash2 className="size-4" /> Excluir
      </button>
    </div>
  );
}

function EditCustomerForm({ customer, onCancel, onSaved }:
  { customer: CustomerDetails; onCancel: () => void; onSaved: () => void }) {
  const upd = useServerFn(updateCustomer);
  const [name, setName] = useState(customer.name);
  const [cpf, setCpf] = useState(customer.cpf ? maskCpfCrm(customer.cpf) : "");
  const [email, setEmail] = useState(customer.email ?? "");
  const [phone, setPhone] = useState(customer.phone ?? "");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await upd({ data: {
        cardId: customer.id,
        name: name.trim(),
        cpf: cpf.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
      } });
      toast.success("Cliente atualizado.");
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao salvar.");
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} className="px-6 py-5 space-y-4">
      <div>
        <label className="text-xs uppercase tracking-widest text-slate-400">Nome completo</label>
        <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest text-slate-400">CPF</label>
        <input required inputMode="numeric" maxLength={14} value={cpf} onChange={(e) => setCpf(maskCpfCrm(e.target.value))}
          className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest text-slate-400">E-mail</label>
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest text-slate-400">Telefone</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)}
          placeholder="(11) 90000-0000"
          className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
      </div>
      <div className="flex gap-2 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 py-3 rounded-full border border-white/10 text-slate-200 hover:bg-white/5">
          Cancelar
        </button>
        <button type="submit" disabled={loading} className="flex-1 py-3 rounded-full bg-white text-space-950 font-semibold hover:bg-slate-200 disabled:opacity-50">
          {loading ? "Salvando…" : "Salvar alterações"}
        </button>
      </div>
    </form>
  );
}
