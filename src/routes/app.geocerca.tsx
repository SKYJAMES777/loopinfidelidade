import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MapPin, Plus, Trash2, Save, Radar } from "lucide-react";
import {
  listMyGeofenceCampaigns,
  upsertGeofenceCampaign,
  deleteGeofenceCampaign,
} from "@/lib/geofence.functions";
import {
  getGeofenceEnabled,
  setGeofenceEnabled,
  useGeofenceWatcher,
} from "@/lib/use-geofence";

export const Route = createFileRoute("/app/geocerca")({
  head: () => ({ meta: [{ title: "Geocerca — Loopin" }] }),
  component: GeofencePage,
});

function GeofencePage() {
  const listFn = useServerFn(listMyGeofenceCampaigns);
  const upsertFn = useServerFn(upsertGeofenceCampaign);
  const deleteFn = useServerFn(deleteGeofenceCampaign);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["geofence-campaigns"],
    queryFn: () => listFn(),
  });

  const upsert = useMutation({
    mutationFn: (vars: any) => upsertFn({ data: vars }),
    onSuccess: () => {
      toast.success("Campanha salva");
      qc.invalidateQueries({ queryKey: ["geofence-campaigns"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Removida");
      qc.invalidateQueries({ queryKey: ["geofence-campaigns"] });
    },
  });

  const [editing, setEditing] = useState<any | null>(null);
  const [trackEnabled, setTrackEnabled] = useState(false);
  useEffect(() => setTrackEnabled(getGeofenceEnabled()), []);
  useGeofenceWatcher();

  const est = data?.establishment;
  const hasCoords = !!(est?.latitude && est?.longitude);

  return (
    <>
      <TopBar title="Geocerca" subtitle="Dispare push quando o cliente entra no raio do seu estabelecimento." />
      <div className="p-6 md:p-10 space-y-8">
        <PageHeader
          title="Campanhas por proximidade"
          description="Crie regras de geocerca e envie notificações automáticas quando seus clientes se aproximarem."
          action={
            <button
              onClick={() =>
                setEditing({
                  name: "",
                  title: est?.name ?? "Meu estabelecimento",
                  body: "Estamos pertinho! Passa aqui 😉",
                  url: "/app/dashboard",
                  radius_m: 300,
                  cooldown_minutes: 240,
                  enabled: true,
                })
              }
              className="px-4 py-2.5 rounded-full bg-white text-space-950 text-xs font-semibold uppercase tracking-widest flex items-center gap-2 hover:bg-slate-200 transition"
            >
              <Plus className="size-4" /> Nova campanha
            </button>
          }
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <MapPin className="size-5 text-accent-orange" />
              <h3 className="text-white font-semibold">Localização do estabelecimento</h3>
            </div>
            {est ? (
              <div className="text-sm text-slate-300 space-y-1">
                <div className="font-medium text-white">{est.name}</div>
                <div className="text-xs text-slate-500">
                  {est.formatted_address ?? "Endereço não cadastrado"}
                </div>
                <div className="text-xs text-slate-500">
                  {hasCoords
                    ? `lat ${est.latitude?.toFixed(5)}, lng ${est.longitude?.toFixed(5)}`
                    : "⚠ Sem coordenadas — cadastre o endereço em Configurações."}
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-400">
                Cadastre seu estabelecimento em Configurações.
              </div>
            )}
          </div>

          <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Radar className="size-5 text-accent-neon" />
              <h3 className="text-white font-semibold">Rastreamento neste dispositivo</h3>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Ative para que este navegador verifique a proximidade do(s) estabelecimento(s) e receba pushes
              automáticos quando entrar no raio. Requer permissão de localização e notificações.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Geocerca ativa</span>
              <Switch
                checked={trackEnabled}
                onCheckedChange={(v) => {
                  setGeofenceEnabled(v);
                  setTrackEnabled(v);
                  toast.success(v ? "Rastreamento ativado — recarregue para iniciar" : "Rastreamento desativado");
                }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white/[0.03] border border-white/5 overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-sm text-slate-400">Carregando…</div>
          ) : (data?.campaigns ?? []).length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              Nenhuma campanha de geocerca. Crie a primeira para começar.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {data!.campaigns.map((c: any) => (
                <div key={c.id} className="p-5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold">{c.name}</span>
                      <span
                        className={
                          "text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold " +
                          (c.enabled
                            ? "bg-accent-neon/15 text-accent-neon"
                            : "bg-white/10 text-slate-400")
                        }
                      >
                        {c.enabled ? "Ativa" : "Pausada"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1 truncate">
                      {c.title} — {c.body}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Raio {c.radius_m}m • Cooldown {c.cooldown_minutes}min
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEditing(c)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => remove.mutate(c.id)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-destructive/20 text-slate-400 hover:text-destructive transition"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {editing && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
            <div className="w-full max-w-lg rounded-3xl bg-space-950 border border-white/10 p-6 space-y-4">
              <h3 className="text-white font-semibold">
                {editing.id ? "Editar campanha" : "Nova campanha"}
              </h3>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Nome interno</Label>
                  <Input
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="bg-white/[0.04] border-white/10 text-white"
                  />
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Título do push</Label>
                  <Input
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="bg-white/[0.04] border-white/10 text-white"
                  />
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Mensagem</Label>
                  <Textarea
                    rows={3}
                    value={editing.body}
                    onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                    className="bg-white/[0.04] border-white/10 text-white resize-none"
                  />
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-widest text-slate-400">URL ao tocar</Label>
                  <Input
                    value={editing.url ?? ""}
                    onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                    className="bg-white/[0.04] border-white/10 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs uppercase tracking-widest text-slate-400">Raio (m)</Label>
                    <Input
                      type="number"
                      min={20}
                      max={10000}
                      value={editing.radius_m}
                      onChange={(e) =>
                        setEditing({ ...editing, radius_m: Number(e.target.value) })
                      }
                      className="bg-white/[0.04] border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-xs uppercase tracking-widest text-slate-400">Cooldown (min)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={editing.cooldown_minutes}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          cooldown_minutes: Number(e.target.value),
                        })
                      }
                      className="bg-white/[0.04] border-white/10 text-white"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm text-slate-300">Ativa</Label>
                  <Switch
                    checked={editing.enabled}
                    onCheckedChange={(v) => setEditing({ ...editing, enabled: v })}
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setEditing(null)}
                  className="flex-1 py-2.5 rounded-full bg-white/5 text-slate-200 text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={() =>
                    upsert.mutate({
                      id: editing.id,
                      name: editing.name,
                      title: editing.title,
                      body: editing.body,
                      url: editing.url || null,
                      radius_m: editing.radius_m,
                      cooldown_minutes: editing.cooldown_minutes,
                      enabled: editing.enabled,
                    })
                  }
                  disabled={upsert.isPending}
                  className="flex-1 py-2.5 rounded-full bg-white text-space-950 text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Save className="size-4" /> Salvar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}