import { createFileRoute } from "@tanstack/react-router";
import { Search, Building2, KeyRound, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, useMemo } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listEstablishments,
  setEstablishmentEnabled,
  updateEstablishmentCredentials,
  updateEstablishmentPlan,
  PLAN_OPTIONS,
} from "@/lib/establishments.functions";
import { Switch } from "@/components/ui/switch";
import { EmptyState } from "@/components/loopin/EmptyState";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/companies")({
  head: () => ({ meta: [{ title: "Estabelecimentos — Loopin Admin" }] }),
  component: AdminCompanies,
});

function AdminCompanies() {
  const fetchList = useServerFn(listEstablishments);
  const toggleFn = useServerFn(setEstablishmentEnabled);
  const updateCredsFn = useServerFn(updateEstablishmentCredentials);
  const updatePlanFn = useServerFn(updateEstablishmentPlan);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<{ id: string; email: string; name: string | null; plan: string } | null>(null);
  const [emailDraft, setEmailDraft] = useState("");
  const [passwordDraft, setPasswordDraft] = useState("");
  const [planDraft, setPlanDraft] = useState<string>("Starter");
  const [showPassword, setShowPassword] = useState(false);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["admin", "establishments"],
    queryFn: () => fetchList(),
  });

  const toggle = useMutation({
    mutationFn: (vars: { id: string; enabled: boolean }) =>
      toggleFn({ data: vars }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "establishments"] }),
  });

  const updateCreds = useMutation({
    mutationFn: (vars: { id: string; email?: string; password?: string }) =>
      updateCredsFn({ data: vars }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "establishments"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updatePlan = useMutation({
    mutationFn: (vars: { id: string; plan: string }) => updatePlanFn({ data: vars }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "establishments"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  function openEditor(c: { id: string; email: string; name: string | null; plan: string }) {
    setEditing(c);
    setEmailDraft(c.email);
    setPasswordDraft("");
    setPlanDraft(c.plan);
    setShowPassword(false);
  }

  async function submitEditor() {
    if (!editing) return;
    const tasks: Promise<unknown>[] = [];
    const payload: { id: string; email?: string; password?: string } = { id: editing.id };
    if (emailDraft.trim() && emailDraft.trim() !== editing.email) payload.email = emailDraft.trim();
    if (passwordDraft) {
      if (passwordDraft.length < 8) return toast.error("Senha deve ter no mínimo 8 caracteres.");
      payload.password = passwordDraft;
    }
    if (payload.email || payload.password) tasks.push(updateCreds.mutateAsync(payload));
    if (planDraft !== editing.plan) tasks.push(updatePlan.mutateAsync({ id: editing.id, plan: planDraft }));
    if (tasks.length === 0) return toast.error("Nada para atualizar.");
    try {
      await Promise.all(tasks);
      toast.success("Estabelecimento atualizado.");
      setEditing(null);
      setPasswordDraft("");
      setShowPassword(false);
    } catch {
      /* errors handled per-mutation */
    }
  }

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return items;
    return items.filter(
      (i) =>
        (i.name ?? "").toLowerCase().includes(s) ||
        (i.tenant ?? "").toLowerCase().includes(s) ||
        i.email.toLowerCase().includes(s),
    );
  }, [items, search]);

  return (
    <div className="p-4 sm:p-6 lg:p-10 space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Estabelecimentos</h1>
          <p className="text-sm text-slate-400 mt-1">
            {isLoading ? "Carregando..." : `${items.length} contas cadastradas no Loopin.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.04] border border-white/5 rounded-full text-sm w-72">
            <Search className="size-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none flex-1 placeholder:text-slate-500 text-slate-200"
              placeholder="Buscar lojista..."
            />
          </div>
        </div>
      </div>

      {!isLoading && items.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Nenhum estabelecimento cadastrado ainda."
          description="Assim que um lojista se cadastrar em /app/login, ele aparecerá aqui automaticamente."
        />
      ) : (
      <div className="rounded-3xl border border-white/5 bg-white/[0.03] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-slate-500">
            <tr>
              <th className="text-left p-4">Estabelecimento</th>
              <th className="text-left p-4">E-mail</th>
              <th className="text-left p-4">Tenant</th>
              <th className="text-left p-4">Plano</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Criado</th>
              <th className="text-left p-4">Ativo</th>
              <th className="text-left p-4">Acesso</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-lg bg-gradient-brand grid place-items-center">
                      <Building2 className="size-4 text-white" />
                    </div>
                    <div>
                      <div className="text-white font-medium">{c.name ?? "—"}</div>
                      <div className="text-[11px] text-slate-500">{c.id.slice(0, 8)}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-300">{c.email || "—"}</td>
                <td className="p-4 text-slate-300">{c.tenant ?? "—"}</td>
                <td className="p-4">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-accent-blue/15 text-accent-blue">
                    {c.plan}
                  </span>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {(PLAN_OPTIONS.find((p) => p.name === c.plan)?.cards ?? 0).toLocaleString("pt-BR")} cartões
                  </div>
                </td>
                <td className="p-4">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    c.enabled
                      ? "bg-accent-neon/15 text-accent-neon"
                      : "bg-red-500/15 text-red-400"
                  }`}>{c.enabled ? "ativo" : "desabilitado"}</span>
                </td>
                <td className="p-4 text-slate-500 text-xs">
                  {new Date(c.created_at).toLocaleDateString("pt-BR")}
                </td>
                <td className="p-4">
                  <Switch
                    checked={c.enabled}
                    disabled={toggle.isPending}
                    onCheckedChange={(v) =>
                      toggle.mutate({ id: c.id, enabled: v })
                    }
                  />
                </td>
                <td className="p-4">
                  <button
                    onClick={() => openEditor({ id: c.id, email: c.email, name: c.name, plan: c.plan })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 transition"
                  >
                    <KeyRound className="size-3.5" /> Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="border-white/10 bg-space-950 text-white">
          <DialogHeader>
            <DialogTitle>Editar acesso do estabelecimento</DialogTitle>
            <DialogDescription className="text-slate-400">
              {editing?.name ?? "Estabelecimento"} — por segurança, a senha atual não pode ser exibida. Defina uma nova senha para substituí-la.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-400">Plano contratado</Label>
              <Select value={planDraft} onValueChange={setPlanDraft}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-space-950 border-white/10 text-white">
                  {PLAN_OPTIONS.map((p) => {
                    const current = editing?.plan === p.name;
                    const currentIdx = PLAN_OPTIONS.findIndex((x) => x.name === editing?.plan);
                    const thisIdx = PLAN_OPTIONS.findIndex((x) => x.name === p.name);
                    const isUpgrade = thisIdx > currentIdx;
                    const isDowngrade = thisIdx < currentIdx;
                    return (
                      <SelectItem key={p.name} value={p.name}>
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span className="font-medium">{p.name}</span>
                          <span className="text-xs text-slate-400">
                            {p.cards.toLocaleString("pt-BR")} cartões · R${p.price}/mês
                          </span>
                          {current && <span className="text-[10px] text-accent-neon ml-1">atual</span>}
                          {isUpgrade && <span className="text-[10px] text-accent-orange ml-1">upgrade</span>}
                          {isDowngrade && <span className="text-[10px] text-slate-500 ml-1">downgrade</span>}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PLAN_OPTIONS.filter((p) => {
                  const currentIdx = PLAN_OPTIONS.findIndex((x) => x.name === editing?.plan);
                  const thisIdx = PLAN_OPTIONS.findIndex((x) => x.name === p.name);
                  return thisIdx > currentIdx;
                }).map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setPlanDraft(p.name)}
                    className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                      planDraft === p.name
                        ? "border-accent-orange bg-accent-orange/15 text-accent-orange"
                        : "border-white/10 text-slate-300 hover:bg-white/5"
                    }`}
                  >
                    ↑ {p.name} ({p.cards.toLocaleString("pt-BR")})
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-400">E-mail de login</Label>
              <Input
                type="email"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-400">Nova senha (opcional)</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={passwordDraft}
                  onChange={(e) => setPasswordDraft(e.target.value)}
                  placeholder="Mín. 8 caracteres"
                  className="bg-white/5 border-white/10 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Deixe em branco para manter a senha atual. Ao salvar, o estabelecimento usará a nova senha no próximo login.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setEditing(null)}
              className="text-slate-300 hover:text-white hover:bg-white/5"
            >
              Cancelar
            </Button>
            <Button
              onClick={submitEditor}
              disabled={updateCreds.isPending}
              className="bg-accent-orange text-white hover:bg-accent-orange/90"
            >
              {updateCreds.isPending ? <Loader2 className="size-4 animate-spin" /> : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}