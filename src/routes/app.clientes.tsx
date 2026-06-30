import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, UserPlus, X, Pencil, Trash2, Power, QrCode as QrIcon, Share2, Printer, CreditCard, Plus, Eye, MoreVertical, Link2 } from "lucide-react";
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
  addPointsToCard,
  type CustomerDetails,
  type CustomerRow,
} from "@/lib/enrollment.functions";
import QRCode from "qrcode";
import { WalletCard } from "@/components/loopin/WalletCard";

export const Route = createFileRoute("/app/clientes")({
  ssr: false,
  head: () => ({ meta: [{ title: "Clientes — Loopin" }] }),
  component: ClientesPage,
});

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE" | "Bronze" | "Prata" | "Ouro" | "Diamante";
type SortKey = "name" | "createdAt" | "points" | "visits" | "tier";
const TIER_ORDER: Record<CustomerRow["tier"], number> = { Bronze: 0, Prata: 1, Ouro: 2, Diamante: 3 };
const PAGE_SIZE = 20;

function ClientesPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pointsFor, setPointsFor] = useState<CustomerRow | null>(null);
  const [qrFor, setQrFor] = useState<CustomerRow | null>(null);
  const list = useServerFn(listMyCustomers);
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["my-customers"],
    queryFn: () => list(),
  });

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return rows.filter((c) => {
      if (status === "ACTIVE" && !c.enabled) return false;
      if (status === "INACTIVE" && c.enabled) return false;
      if (status === "Bronze" || status === "Prata" || status === "Ouro" || status === "Diamante") {
        if (c.tier !== status) return false;
      }
      if (!term) return true;
      const inName = c.name.toLowerCase().includes(term);
      const inCpf = digits.length > 0 && (c.cpf ?? "").includes(digits);
      const inPhone = digits.length > 0 && (c.phone ?? "").replace(/\D/g, "").includes(digits);
      const inCode = (c.customerCode ?? "").toLowerCase().includes(term);
      return inName || inCpf || inPhone || inCode;
    });
  }, [rows, q, status]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const dir = sortDir === "asc" ? 1 : -1;
    arr.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name": cmp = a.name.localeCompare(b.name, "pt-BR"); break;
        case "createdAt": cmp = a.createdAt.localeCompare(b.createdAt); break;
        case "points": cmp = a.points - b.points; break;
        case "visits": cmp = a.visits - b.visits; break;
        case "tier": cmp = TIER_ORDER[a.tier] - TIER_ORDER[b.tier]; break;
      }
      return cmp * dir;
    });
    return arr;
  }, [filtered, sortKey, sortDir]);

  useEffect(() => { setPage(1); }, [q, status, sortKey, sortDir]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const refresh = () => qc.invalidateQueries({ queryKey: ["my-customers"] });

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

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white/[0.04] border border-white/10 rounded-full flex-1 min-w-[240px] max-w-md">
              <Search className="size-4 text-slate-500" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome, CPF, telefone ou QR Code" className="bg-transparent outline-none flex-1 text-sm text-white placeholder:text-slate-500" />
              {q && (
                <button onClick={() => setQ("")} className="text-slate-500 hover:text-white"><X className="size-4" /></button>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Ordenar:</span>
              <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)}
                className="bg-white/[0.04] border border-white/10 rounded-full px-3 py-2 text-slate-200 outline-none">
                <option value="createdAt">Data de cadastro</option>
                <option value="name">Nome</option>
                <option value="points">Pontuação</option>
                <option value="visits">Visitas</option>
                <option value="tier">Categoria</option>
              </select>
              <button onClick={() => setSortDir((d) => d === "asc" ? "desc" : "asc")}
                className="px-3 py-2 rounded-full border border-white/10 text-slate-200 hover:bg-white/5">
                {sortDir === "asc" ? "↑" : "↓"}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              ["ALL", "Todos", rows.length],
              ["ACTIVE", "Ativos", rows.filter((r) => r.enabled).length],
              ["INACTIVE", "Inativos", rows.filter((r) => !r.enabled).length],
              ["Bronze", "Bronze", rows.filter((r) => r.tier === "Bronze").length],
              ["Prata", "Prata", rows.filter((r) => r.tier === "Prata").length],
              ["Ouro", "Ouro", rows.filter((r) => r.tier === "Ouro").length],
              ["Diamante", "Diamante", rows.filter((r) => r.tier === "Diamante").length],
            ] as const).map(([k, label, count]) => (
              <button key={k} onClick={() => setStatus(k)}
                className={`px-3 py-1.5 rounded-full text-xs border transition ${status === k ? "bg-white text-space-950 border-white font-semibold" : "border-white/10 text-slate-300 hover:bg-white/5"}`}>
                {label} <span className="opacity-60">· {count}</span>
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-sm text-slate-400">Carregando…</div>
        ) : sorted.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title={q || status !== "ALL" ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
            description={q || status !== "ALL" ? "Ajuste a busca ou os filtros." : "Cadastre seu primeiro cliente para começar a emitir cartões e ativar campanhas."}
          />
        ) : (
        <>
        <div className="rounded-[28px] bg-white/[0.03] border border-white/5 overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="px-5 py-4 font-semibold">Cliente</th>
                  <th className="px-3 py-4 font-semibold">Categoria</th>
                  <th className="px-3 py-4 font-semibold">Status</th>
                  <th className="px-3 py-4 font-semibold text-right">Visitas</th>
                  <th className="px-3 py-4 font-semibold text-right">Pontos</th>
                  <th className="px-3 py-4 font-semibold text-right">Cadastro</th>
                  <th className="px-5 py-4 font-semibold text-right">Ações rápidas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pageRows.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition">
                    <td className="px-5 py-3 cursor-pointer" onClick={() => setSelectedId(c.id)}>
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-full grid place-items-center font-bold text-xs bg-accent-blue/15 text-accent-blue">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-white truncate">{c.name}</div>
                          <div className="text-xs text-slate-500 truncate">{c.phone ?? c.email ?? c.cpf ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3"><TierBadge tier={c.tier} /></td>
                    <td className="px-3 py-3"><StatusBadge enabled={c.enabled} /></td>
                    <td className="px-3 py-3 text-right text-slate-300">{c.visits}</td>
                    <td className="px-3 py-3 text-right text-white font-semibold">{c.points.toLocaleString("pt-BR")}</td>
                    <td className="px-3 py-3 text-right text-slate-400 text-xs">{new Date(c.createdAt).toLocaleDateString("pt-BR")}</td>
                    <td className="px-5 py-3 text-right">
                      <QuickActions
                        row={c}
                        onView={() => setSelectedId(c.id)}
                        onEdit={() => setSelectedId(c.id)}
                        onAddPoints={() => setPointsFor(c)}
                        onQr={() => setQrFor(c)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-white/5">
            {pageRows.map((c) => (
              <div key={c.id} className="p-4 space-y-3">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => setSelectedId(c.id)}>
                  <div className="size-10 rounded-full grid place-items-center font-bold text-xs bg-accent-blue/15 text-accent-blue">
                    {c.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white truncate">{c.name}</div>
                    <div className="text-xs text-slate-500 truncate">{c.phone ?? c.email ?? c.cpf ?? "—"}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-semibold text-sm">{c.points.toLocaleString("pt-BR")} pts</div>
                    <div className="text-[10px] text-slate-500">{c.visits} visitas</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <TierBadge tier={c.tier} />
                  <StatusBadge enabled={c.enabled} />
                </div>
                <QuickActions
                  row={c}
                  onView={() => setSelectedId(c.id)}
                  onEdit={() => setSelectedId(c.id)}
                  onAddPoints={() => setPointsFor(c)}
                  onQr={() => setQrFor(c)}
                />
              </div>
            ))}
          </div>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-slate-400">
            <div>Mostrando {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, sorted.length)} de {sorted.length}</div>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1}
                className="px-3 py-1.5 rounded-full border border-white/10 hover:bg-white/5 disabled:opacity-40">Anterior</button>
              <span className="text-slate-300">{safePage} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}
                className="px-3 py-1.5 rounded-full border border-white/10 hover:bg-white/5 disabled:opacity-40">Próximo</button>
            </div>
          </div>
        )}
        </>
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
      {pointsFor && (
        <QuickPointsModal row={pointsFor} onClose={() => setPointsFor(null)} onDone={refresh} />
      )}
      {qrFor && (
        <QuickQrModal row={qrFor} onClose={() => setQrFor(null)} />
      )}
    </>
  );
}

// ===================== Ações rápidas inline =================================

function QuickActions({ row, onView, onEdit, onAddPoints, onQr }: {
  row: CustomerRow;
  onView: () => void;
  onEdit: () => void;
  onAddPoints: () => void;
  onQr: () => void;
}) {
  const toggleFn = useServerFn(setCustomerEnabled);
  const removeFn = useServerFn(deleteCustomer);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const walletUrl = typeof window !== "undefined" ? `${window.location.origin}/card/${row.id}` : `/card/${row.id}`;
  const payload = row.customerCode ?? `LOOPIN:C:${row.id}`;

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menu]);

  const shareQr = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const dataUrl = await QRCode.toDataURL(payload, { width: 600, margin: 1 });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `qr-${row.name}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `QR de ${row.name}` });
      } else {
        const a = document.createElement("a"); a.href = dataUrl; a.download = file.name; a.click();
        toast.success("QR Code baixado.");
      }
    } catch (err) { console.error(err); toast.error("Falha ao compartilhar."); }
  };

  const printQr = async () => {
    try {
      const dataUrl = await QRCode.toDataURL(payload, { width: 600, margin: 2 });
      const w = window.open("", "_blank");
      if (!w) return;
      w.document.write(`<html><head><title>QR ${row.name}</title></head><body style="display:grid;place-items:center;font-family:sans-serif;padding:24px"><h3>${row.name}</h3><img src="${dataUrl}" /><p>${payload}</p><script>window.onload=()=>window.print()</script></body></html>`);
      w.document.close();
    } catch (e) { console.error(e); toast.error("Falha ao imprimir."); }
  };

  const shareWallet = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `Wallet de ${row.name}`, url: walletUrl });
      } else {
        await navigator.clipboard.writeText(walletUrl);
        toast.success("Link da wallet copiado.");
      }
    } catch (e) { console.error(e); }
  };

  const doToggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await toggleFn({ data: { cardId: row.id, enabled: !row.enabled } });
      toast.success(r.enabled ? "Cliente reativado." : "Cliente desativado.");
      qc.invalidateQueries({ queryKey: ["my-customers"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao atualizar status.");
    } finally { setBusy(false); }
  };

  const doDelete = async () => {
    if (busy) return;
    if (!window.confirm(`Excluir ${row.name}? Esta ação é permanente.`)) return;
    setBusy(true);
    try {
      await removeFn({ data: { cardId: row.id } });
      toast.success("Cliente excluído.");
      qc.invalidateQueries({ queryKey: ["my-customers"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível excluir (cliente pode ter movimentações).");
    } finally { setBusy(false); }
  };

  const stop = (fn: () => void) => (e: React.MouseEvent) => { e.stopPropagation(); fn(); setMenu(false); };

  return (
    <div className="inline-flex items-center gap-1 relative" onClick={(e) => e.stopPropagation()}>
      <IconBtn label="Adicionar pontos" onClick={stop(onAddPoints)}><Plus className="size-3.5" /></IconBtn>
      <IconBtn label="Visualizar QR Code" onClick={stop(onQr)}><QrIcon className="size-3.5" /></IconBtn>
      <IconBtn label="Compartilhar QR" onClick={shareQr}><Share2 className="size-3.5" /></IconBtn>
      <a href={walletUrl} target="_blank" rel="noreferrer" title="Abrir Wallet Digital"
        onClick={(e) => e.stopPropagation()}
        className="size-8 grid place-items-center rounded-full border border-white/10 text-slate-300 hover:bg-white/5">
        <CreditCard className="size-3.5" />
      </a>
      <button onClick={(e) => { e.stopPropagation(); setMenu((m) => !m); }} title="Mais"
        className="size-8 grid place-items-center rounded-full border border-white/10 text-slate-300 hover:bg-white/5">
        <MoreVertical className="size-3.5" />
      </button>
      {menu && (
        <div className="absolute right-0 top-full mt-1 z-20 bg-space-900 border border-white/10 rounded-2xl py-1 min-w-[210px] shadow-2xl">
          <button onClick={stop(onView)} className="w-full text-left px-4 py-2 text-xs text-slate-200 hover:bg-white/5 flex items-center gap-2"><Eye className="size-3.5" /> Visualizar</button>
          <button onClick={stop(onEdit)} className="w-full text-left px-4 py-2 text-xs text-slate-200 hover:bg-white/5 flex items-center gap-2"><Pencil className="size-3.5" /> Editar</button>
          <button onClick={stop(printQr)} className="w-full text-left px-4 py-2 text-xs text-slate-200 hover:bg-white/5 flex items-center gap-2"><Printer className="size-3.5" /> Imprimir QR</button>
          <button onClick={stop(shareWallet)} className="w-full text-left px-4 py-2 text-xs text-slate-200 hover:bg-white/5 flex items-center gap-2"><Link2 className="size-3.5" /> Compartilhar Wallet</button>
          <div className="my-1 h-px bg-white/5" />
          <button onClick={stop(doToggle)} disabled={busy} className="w-full text-left px-4 py-2 text-xs text-amber-300 hover:bg-white/5 flex items-center gap-2 disabled:opacity-50"><Power className="size-3.5" /> {row.enabled ? "Desativar" : "Reativar"}</button>
          <button onClick={stop(doDelete)} disabled={busy} className="w-full text-left px-4 py-2 text-xs text-rose-300 hover:bg-white/5 flex items-center gap-2 disabled:opacity-50"><Trash2 className="size-3.5" /> Excluir</button>
        </div>
      )}
    </div>
  );
}

function IconBtn({ children, label, onClick, disabled }: {
  children: React.ReactNode; label: string; onClick: (e: React.MouseEvent) => void; disabled?: boolean;
}) {
  return (
    <button title={label} aria-label={label} onClick={onClick} disabled={disabled}
      className="size-8 grid place-items-center rounded-full border border-white/10 text-slate-300 hover:bg-white/5 disabled:opacity-40">
      {children}
    </button>
  );
}

function QuickPointsModal({ row, onClose, onDone }: { row: CustomerRow; onClose: () => void; onDone: () => void }) {
  const add = useServerFn(addPointsToCard);
  const [amount, setAmount] = useState(1);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || amount < 1) return;
    setLoading(true);
    try {
      const r = await add({ data: { cardId: row.id, amount, note: note.trim() || undefined } });
      toast.success(`+${amount} pts`, { description: `Novo saldo: ${r.totalPoints.toLocaleString("pt-BR")}` });
      onDone();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao registrar pontos.");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-space-900 border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Adicionar pontos</h3>
          <button type="button" onClick={onClose} className="size-8 grid place-items-center rounded-full hover:bg-white/5 text-slate-400"><X className="size-4" /></button>
        </div>
        <p className="text-xs text-slate-400">{row.name}</p>
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">Quantidade</label>
          <input type="number" min={1} max={100000} value={amount} onChange={(e) => setAmount(Number(e.target.value))}
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">Observação (opcional)</label>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={280}
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
            placeholder="Ex.: combo do almoço" />
        </div>
        <button type="submit" disabled={loading} className="w-full py-3 rounded-full bg-white text-space-950 font-semibold hover:bg-slate-200 disabled:opacity-50">
          {loading ? "Salvando…" : "Adicionar pontos"}
        </button>
      </form>
    </div>
  );
}

function QuickQrModal({ row, onClose }: { row: CustomerRow; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const payload = row.customerCode ?? `LOOPIN:C:${row.id}`;
  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, payload, { width: 240, margin: 1, color: { dark: "#020617", light: "#ffffff" } }).catch(() => undefined);
    }
  }, [payload]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-sm bg-space-900 border border-white/10 rounded-3xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">QR Code · {row.name}</h3>
          <button type="button" onClick={onClose} className="size-8 grid place-items-center rounded-full hover:bg-white/5 text-slate-400"><X className="size-4" /></button>
        </div>
        <div className="grid place-items-center">
          <div className="bg-white p-3 rounded-2xl"><canvas ref={canvasRef} /></div>
        </div>
        <p className="text-center text-xs text-slate-500 break-all">{payload}</p>
      </div>
    </div>
  );
}

function NewCustomerModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const enroll = useServerFn(enrollCustomerByOwner);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [notes, setNotes] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const r = await enroll({ data: {
        name: name.trim(),
        cpf: cpf.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        birthDate: birthDate.trim() || null,
        notes: notes.trim() || null,
        enabled,
      } });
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
      <form onSubmit={submit} className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-space-900 border border-white/10 rounded-3xl p-6 space-y-4">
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
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">Telefone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="(11) 90000-0000"
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">Data de nascimento <span className="normal-case text-slate-500">(opcional)</span></label>
          <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)}
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-slate-400">Observações <span className="normal-case text-slate-500">(opcional)</span></label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={1000}
            placeholder="Preferências, alergias, anotações internas…"
            className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue resize-none" />
        </div>
        <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-space-950 px-4 py-3">
          <span className="text-sm text-slate-200">Status ativo</span>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)}
            className="size-4 accent-accent-blue" />
        </label>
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
    ["Nascimento", data.birthDate ? new Date(data.birthDate + "T00:00:00").toLocaleDateString("pt-BR") : "—"],
    ["Cadastrado em", new Date(data.createdAt).toLocaleDateString("pt-BR")],
    ["Pontuação atual", data.points.toLocaleString("pt-BR")],
    ["Visitas", String(data.visits)],
    ["Última visita", data.lastVisitAt ? new Date(data.lastVisitAt).toLocaleString("pt-BR") : "—"],
  ];
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] divide-y divide-white/5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="text-slate-400">{k}</span>
            <span className="text-white font-medium text-right">{v}</span>
          </div>
        ))}
      </div>
      {data.notes ? (
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 text-sm">
          <div className="text-slate-400 mb-1">Observações</div>
          <div className="text-white whitespace-pre-wrap">{data.notes}</div>
        </div>
      ) : null}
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
  const [birthDate, setBirthDate] = useState(customer.birthDate ?? "");
  const [notes, setNotes] = useState(customer.notes ?? "");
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
        birthDate: birthDate.trim() || null,
        notes: notes.trim() || null,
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
      <div>
        <label className="text-xs uppercase tracking-widest text-slate-400">Data de nascimento <span className="normal-case text-slate-500">(opcional)</span></label>
        <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)}
          className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue" />
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest text-slate-400">Observações <span className="normal-case text-slate-500">(opcional)</span></label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={1000}
          className="mt-1 w-full bg-space-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue resize-none" />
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
