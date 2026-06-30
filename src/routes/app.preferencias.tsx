import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Sliders, Bell, Globe2 } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Switch } from "@/components/ui/switch";
import {
  getMySystemPreferences,
  updateMySystemPreferences,
  DEFAULT_SYSTEM_PREFERENCES,
  type SystemPreferences,
} from "@/lib/establishment-profile.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/preferencias")({
  head: () => ({ meta: [{ title: "Preferências — Loopin" }] }),
  component: PreferenciasPage,
});

const inputCls =
  "w-full bg-white/[0.04] border border-white/5 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue/50 disabled:opacity-50";
const labelCls = "text-xs uppercase tracking-widest text-slate-500";
const cardCls = "p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4";

const TIMEZONES = [
  "America/Sao_Paulo",
  "America/Manaus",
  "America/Belem",
  "America/Fortaleza",
  "America/Recife",
  "America/Bahia",
  "America/Cuiaba",
  "America/Campo_Grande",
  "America/Rio_Branco",
  "America/Noronha",
  "UTC",
];

function PreferenciasPage() {
  const getFn = useServerFn(getMySystemPreferences);
  const saveFn = useServerFn(updateMySystemPreferences);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["my-system-preferences"],
    queryFn: () => getFn(),
  });

  const [prefs, setPrefs] = useState<SystemPreferences>(DEFAULT_SYSTEM_PREFERENCES);

  useEffect(() => {
    if (data) setPrefs(data);
  }, [data]);

  const save = useMutation({
    mutationFn: () => saveFn({ data: prefs }),
    onSuccess: () => {
      toast.success("Preferências salvas");
      qc.invalidateQueries({ queryKey: ["my-system-preferences"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const [pwd, setPwd] = useState({ next: "", confirm: "" });
  const [pwdSaving, setPwdSaving] = useState(false);
  async function changePassword() {
    if (pwd.next.length < 8) return toast.error("Senha deve ter pelo menos 8 caracteres");
    if (pwd.next !== pwd.confirm) return toast.error("As senhas não coincidem");
    setPwdSaving(true);
    const { error } = await supabase.auth.updateUser({ password: pwd.next });
    setPwdSaving(false);
    if (error) return toast.error(error.message);
    setPwd({ next: "", confirm: "" });
    toast.success("Senha alterada");
  }

  const updateNotif = (k: keyof SystemPreferences["notifications"]) => (v: boolean) =>
    setPrefs((p) => ({ ...p, notifications: { ...p.notifications, [k]: v } }));

  return (
    <>
      <TopBar title="Preferências" subtitle="Configurações do sistema, notificações e segurança da conta." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-6 max-w-3xl">
        <PageHeader
          title="Preferências gerais"
          description="Defina como a plataforma deve se comportar para o seu estabelecimento."
        />

        {/* Preferências */}
        <div className={cardCls}>
          <div className="flex items-center gap-2">
            <Sliders className="size-4 text-accent-blue" />
            <h3 className="text-white font-semibold">Sistema</h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2 sm:col-span-2">
              <label className={labelCls}>
                <span className="inline-flex items-center gap-1"><Globe2 className="size-3" /> Fuso horário</span>
              </label>
              <select
                value={prefs.timezone}
                onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })}
                disabled={isLoading}
                className={inputCls}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz} className="bg-space-950">
                    {tz}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Formato da data</label>
              <select
                value={prefs.date_format}
                onChange={(e) => setPrefs({ ...prefs, date_format: e.target.value })}
                disabled={isLoading}
                className={inputCls}
              >
                <option value="DD/MM/YYYY" className="bg-space-950">DD/MM/AAAA</option>
                <option value="MM/DD/YYYY" className="bg-space-950">MM/DD/AAAA</option>
                <option value="YYYY-MM-DD" className="bg-space-950">AAAA-MM-DD</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Formato da hora</label>
              <select
                value={prefs.time_format}
                onChange={(e) => setPrefs({ ...prefs, time_format: e.target.value })}
                disabled={isLoading}
                className={inputCls}
              >
                <option value="24h" className="bg-space-950">24 horas (14:30)</option>
                <option value="12h" className="bg-space-950">12 horas (02:30 PM)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notificações */}
        <div className={cardCls}>
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-accent-neon" />
            <h3 className="text-white font-semibold">Notificações</h3>
          </div>
          <NotifRow
            title="Notificações da plataforma"
            description="Avisos sobre eventos do seu programa de fidelidade."
            checked={prefs.notifications.platform}
            onChange={updateNotif("platform")}
          />
          <NotifRow
            title="Avisos de atualização"
            description="Novidades e melhorias do Loopin."
            checked={prefs.notifications.updates}
            onChange={updateNotif("updates")}
          />
          <NotifRow
            title="Alertas administrativos"
            description="Comunicados importantes da equipe Loopin."
            checked={prefs.notifications.admin_alerts}
            onChange={updateNotif("admin_alerts")}
          />
        </div>

        <div>
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending || isLoading}
            className="px-5 py-2.5 rounded-xl bg-gradient-brand text-white font-medium hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
          >
            {save.isPending && <Loader2 className="size-4 animate-spin" />}
            Salvar preferências
          </button>
        </div>

        {/* Segurança */}
        <div className={cardCls}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-accent-orange" />
            <h3 className="text-white font-semibold">Segurança</h3>
          </div>
          <p className="text-xs text-slate-400 -mt-2">Altere a senha de acesso à sua conta.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelCls}>Nova senha</label>
              <input
                type="password"
                value={pwd.next}
                onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                className={inputCls}
                placeholder="Mínimo 8 caracteres"
              />
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Confirmar nova senha</label>
              <input
                type="password"
                value={pwd.confirm}
                onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <button
              onClick={changePassword}
              disabled={pwdSaving || !pwd.next || !pwd.confirm}
              className="px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-white hover:bg-white/[0.1] disabled:opacity-50 inline-flex items-center gap-2"
            >
              {pwdSaving && <Loader2 className="size-4 animate-spin" />}
              Alterar senha
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function NotifRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-t border-white/5 first:border-t-0 first:pt-0">
      <div className="space-y-0.5">
        <div className="text-sm text-white">{title}</div>
        <div className="text-xs text-slate-400">{description}</div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}