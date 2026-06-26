import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Gift, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { EmptyState } from "@/components/loopin/EmptyState";
import { listMyRewards, upsertReward, deleteReward, type Reward } from "@/lib/rewards.functions";

export const Route = createFileRoute("/app/premios")({
  ssr: false,
  head: () => ({ meta: [{ title: "Prêmios — Loopin" }] }),
  component: PremiosPage,
});

function PremiosPage() {
  const list = useServerFn(listMyRewards);
  const save = useServerFn(upsertReward);
  const remove = useServerFn(deleteReward);
  const [rows, setRows] = useState<Reward[] | null>(null);
  const [editing, setEditing] = useState<Reward | null>(null);
  const [open, setOpen] = useState(false);

  const refresh = async () => {
    try { setRows(await list()); } catch (e) { toast.error(e instanceof Error ? e.message : "Falha"); }
  };
  useEffect(() => { refresh(); }, []);

  return (
    <>
      <TopBar title="Prêmios" subtitle="Catálogo de recompensas que seus clientes podem resgatar." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Catálogo de prêmios"
          description="Defina prêmios resgatáveis por pontos. Clientes resgatam direto pelo cartão digital."
          action={
            <button onClick={() => { setEditing(null); setOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Plus className="size-4" /> Novo prêmio
            </button>
          }
        />

        {rows && rows.length === 0 ? (
          <EmptyState icon={Gift} title="Nenhum prêmio cadastrado" description="Crie prêmios resgatáveis por pontos para incentivar visitas e fidelidade." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(rows ?? []).map((r) => (
              <div key={r.id} className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition relative group">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-white/5 to-transparent grid place-items-center mb-4 overflow-hidden">
                  {r.imageUrl ? <img src={r.imageUrl} alt={r.name} className="size-full object-cover" /> : <Gift className="size-12 text-accent-orange/60" />}
                </div>
                <div className="flex items-center gap-2 text-xs text-accent-orange font-semibold mb-2">
                  <Gift className="size-3.5" /> {r.costPoints} pontos
                </div>
                <h3 className="text-white font-semibold">{r.name}</h3>
                {r.description && <p className="text-xs text-slate-400 mt-1 line-clamp-2">{r.description}</p>}
                <p className="text-[11px] text-slate-500 mt-2">Validade: {r.validityDays} dias · {r.active ? "Ativo" : "Pausado"}</p>
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button onClick={() => { setEditing(r); setOpen(true); }} className="size-8 grid place-items-center rounded-lg bg-black/50 text-white hover:bg-black/70"><Pencil className="size-3.5" /></button>
                  <button onClick={async () => {
                    if (!confirm(`Excluir "${r.name}"?`)) return;
                    try { await remove({ data: { id: r.id } }); toast.success("Prêmio excluído"); refresh(); }
                    catch (e) { toast.error(e instanceof Error ? e.message : "Falha"); }
                  }} className="size-8 grid place-items-center rounded-lg bg-black/50 text-red-300 hover:bg-black/70"><Trash2 className="size-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {open && <RewardForm initial={editing} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); refresh(); }} save={save} />}
    </>
  );
}

function RewardForm({ initial, onClose, onSaved, save }: { initial: Reward | null; onClose: () => void; onSaved: () => void; save: (a: { data: { id?: string; name: string; description?: string | null; imageUrl?: string | null; costPoints: number; validityDays: number; active: boolean } }) => Promise<{ id: string }> }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [costPoints, setCostPoints] = useState(String(initial?.costPoints ?? ""));
  const [validityDays, setValidityDays] = useState(String(initial?.validityDays ?? 30));
  const [active, setActive] = useState(initial?.active ?? true);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await save({ data: {
        id: initial?.id, name: name.trim(),
        description: description.trim() || null,
        imageUrl: imageUrl.trim() || null,
        costPoints: Math.max(1, Math.floor(Number(costPoints) || 0)),
        validityDays: Math.max(1, Math.floor(Number(validityDays) || 30)),
        active,
      } });
      toast.success(initial ? "Prêmio atualizado" : "Prêmio criado");
      onSaved();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Falha"); }
    finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-md bg-space-900 rounded-3xl p-6 border border-white/10 space-y-4">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 size-9 grid place-items-center rounded-full bg-white/5 hover:bg-white/10 text-white"><X className="size-4" /></button>
        <h3 className="text-white font-semibold text-lg">{initial ? "Editar prêmio" : "Novo prêmio"}</h3>
        <Field label="Nome"><input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={120} className={inputCls} /></Field>
        <Field label="Descrição"><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={500} className={inputCls} /></Field>
        <Field label="Imagem (URL)"><input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className={inputCls} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Custo (pts)"><input value={costPoints} onChange={(e) => setCostPoints(e.target.value)} required inputMode="numeric" type="number" min={1} className={inputCls} /></Field>
          <Field label="Validade (dias)"><input value={validityDays} onChange={(e) => setValidityDays(e.target.value)} required inputMode="numeric" type="number" min={1} className={inputCls} /></Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Ativo (disponível para resgate)</label>
        <button disabled={busy} className="w-full py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-50">{busy ? "Salvando…" : "Salvar"}</button>
      </form>
    </div>
  );
}

const inputCls = "w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label className="text-xs text-slate-400">{label}</label>{children}</div>;
}
