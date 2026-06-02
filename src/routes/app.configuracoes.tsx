import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, MapPin, Send, Loader2 } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import {
  getMyEstablishment,
  upsertMyEstablishment,
} from "@/lib/establishment-profile.functions";
import { usePushNotifications } from "@/lib/use-push";

export const Route = createFileRoute("/app/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — Loopin" }] }),
  component: ConfigPage,
});

function ConfigPage() {
  const getFn = useServerFn(getMyEstablishment);
  const saveFn = useServerFn(upsertMyEstablishment);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["my-establishment"],
    queryFn: () => getFn(),
  });

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (data) {
      setName(data.name ?? "");
      setAddress(data.address ?? "");
    }
  }, [data]);

  const save = useMutation({
    mutationFn: () => saveFn({ data: { name, address: address || null } }),
    onSuccess: () => {
      toast.success("Estabelecimento salvo");
      qc.invalidateQueries({ queryKey: ["my-establishment"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const push = usePushNotifications();

  return (
    <>
      <TopBar title="Configurações" subtitle="Dados do estabelecimento, notificações e geolocalização." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8 max-w-3xl">
        <PageHeader title="Estabelecimento" description="Endereço será geocodificado pelo Google Maps." />

        <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-slate-500">Nome</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              className="w-full bg-white/[0.04] border border-white/5 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue/50"
              placeholder="Nome do estabelecimento"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-slate-500">Endereço completo</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={isLoading}
              className="w-full bg-white/[0.04] border border-white/5 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue/50"
              placeholder="Rua, número, bairro, cidade, estado"
            />
          </div>

          {data?.latitude && data?.longitude ? (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-accent-neon/5 border border-accent-neon/20 text-sm">
              <MapPin className="size-4 text-accent-neon mt-0.5" />
              <div className="flex-1 text-slate-300">
                <div className="text-white">{data.formatted_address}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {data.latitude.toFixed(6)}, {data.longitude.toFixed(6)}
                </div>
              </div>
            </div>
          ) : null}

          <button
            onClick={() => save.mutate()}
            disabled={save.isPending || !name.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-brand text-white font-medium hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
          >
            {save.isPending && <Loader2 className="size-4 animate-spin" />}
            Salvar
          </button>
        </div>

        <PageHeader title="Notificações Push" description="Receba alertas no navegador quando algo importante acontecer." />

        <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="size-11 rounded-xl bg-white/5 grid place-items-center">
              <Bell className="size-5 text-accent-blue" />
            </div>
            <div className="flex-1">
              <div className="text-white font-semibold">
                {push.subscribed ? "Notificações ativadas" : "Notificações desativadas"}
              </div>
              <div className="text-sm text-slate-400">
                {!push.supported
                  ? "Push só funciona em produção e fora do iframe de preview."
                  : push.permission === "denied"
                  ? "Permissão negada — habilite nas configurações do navegador."
                  : push.subscribed
                  ? "Este dispositivo receberá notificações."
                  : "Clique para permitir notificações neste dispositivo."}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {push.subscribed ? (
              <>
                <button
                  onClick={push.unsubscribe}
                  disabled={push.busy}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 disabled:opacity-50"
                >
                  Desativar
                </button>
                <button
                  onClick={push.sendTest}
                  disabled={push.busy}
                  className="px-4 py-2 rounded-xl bg-accent-blue/20 border border-accent-blue/30 text-accent-blue hover:bg-accent-blue/30 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  <Send className="size-4" /> Enviar teste
                </button>
              </>
            ) : (
              <button
                onClick={push.subscribe}
                disabled={push.busy || !push.supported || push.permission === "denied"}
                className="px-5 py-2.5 rounded-xl bg-gradient-brand text-white font-medium hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
              >
                {push.busy && <Loader2 className="size-4 animate-spin" />}
                Ativar notificações
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
