import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, MapPin, Send, Loader2, Building2, Sliders, ShieldCheck, Award, Phone, Clock } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import {
  getMyEstablishment,
  upsertMyEstablishment,
  updateMyPreferences,
  DEFAULT_PREFERENCES,
  type EstablishmentPreferences,
} from "@/lib/establishment-profile.functions";
import { usePushNotifications } from "@/lib/use-push";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — Loopin" }] }),
  component: ConfigPage,
});

const inputCls =
  "w-full bg-white/[0.04] border border-white/5 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue/50 disabled:opacity-50";
const labelCls = "text-xs uppercase tracking-widest text-slate-500";
const cardCls = "p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4";

function ConfigPage() {
  const getFn = useServerFn(getMyEstablishment);
  const saveFn = useServerFn(upsertMyEstablishment);
  const prefsFn = useServerFn(updateMyPreferences);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["my-establishment"],
    queryFn: () => getFn(),
  });

  const [form, setForm] = useState({
    name: "",
    fantasy_name: "",
    legal_name: "",
    cnpj: "",
    whatsapp: "",
    phone: "",
    email: "",
    logo_url: "",
    address: "",
    address_number: "",
    neighborhood: "",
    city: "",
    state: "",
    cep: "",
    business_hours: "",
    business_days: [] as string[],
  });
  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggleDay = (day: string) =>
    setForm((f) => ({
      ...f,
      business_days: f.business_days.includes(day)
        ? f.business_days.filter((d) => d !== day)
        : [...f.business_days, day],
    }));

  const [prefs, setPrefs] = useState<EstablishmentPreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name ?? "",
        fantasy_name: data.fantasy_name ?? "",
        legal_name: data.legal_name ?? "",
        cnpj: data.cnpj ?? "",
        whatsapp: data.whatsapp ?? "",
        phone: data.phone ?? "",
        email: data.email ?? "",
        logo_url: data.logo_url ?? "",
        address: data.address ?? "",
        address_number: data.address_number ?? "",
        neighborhood: data.neighborhood ?? "",
        city: data.city ?? "",
        state: data.state ?? "",
        cep: data.cep ?? "",
        business_hours: data.business_hours ?? "",
        business_days: data.business_days ?? [],
      });
      setPrefs(data.preferences ?? DEFAULT_PREFERENCES);
    }
  }, [data]);

  const save = useMutation({
    mutationFn: () =>
      saveFn({
        data: {
          name: form.name,
          fantasy_name: form.fantasy_name || null,
          legal_name: form.legal_name || null,
          cnpj: form.cnpj || null,
          whatsapp: form.whatsapp || null,
          phone: form.phone || null,
          email: form.email || null,
          logo_url: form.logo_url || null,
          address: form.address || null,
          address_number: form.address_number || null,
          neighborhood: form.neighborhood || null,
          city: form.city || null,
          state: form.state || null,
          cep: form.cep || null,
          business_hours: form.business_hours || null,
          business_days: form.business_days.length ? form.business_days : null,
        },
      }),
    onSuccess: () => {
      toast.success("Cadastro salvo com sucesso");
      qc.invalidateQueries({ queryKey: ["my-establishment"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const savePrefs = useMutation({
    mutationFn: () => prefsFn({ data: prefs }),
    onSuccess: () => {
      toast.success("Preferências atualizadas");
      qc.invalidateQueries({ queryKey: ["my-establishment"] });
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

  const push = usePushNotifications();

  return (
    <>
      <TopBar title="Configurações" subtitle="Cadastro, preferências do programa e segurança." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-6 max-w-4xl">
        <Tabs defaultValue="cadastro" className="w-full">
          <TabsList className="bg-white/[0.04] border border-white/5 h-auto p-1 flex-wrap">
            <TabsTrigger value="cadastro" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 gap-2">
              <Building2 className="size-4" /> Cadastro
            </TabsTrigger>
            <TabsTrigger value="preferencias" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 gap-2">
              <Sliders className="size-4" /> Preferências
            </TabsTrigger>
            <TabsTrigger value="seguranca" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 gap-2">
              <ShieldCheck className="size-4" /> Segurança
            </TabsTrigger>
          </TabsList>

          {/* ============ CADASTRO ============ */}
          <TabsContent value="cadastro" className="space-y-6 mt-6">
            <PageHeader
              title="Cadastro do estabelecimento"
              description="Fonte única dos dados da empresa. Usados em Wallet, QR Code, Dashboard, Relatórios e página pública."
            />

            {/* Identificação */}
            <div className={cardCls}>
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-accent-blue" />
                <h3 className="text-white font-semibold">Identificação</h3>
              </div>

              <div className="space-y-2">
                <label className={labelCls}>Logo (URL da imagem)</label>
                <div className="flex items-center gap-4">
                  {form.logo_url ? (
                    <img src={form.logo_url} alt="Logo" className="size-16 rounded-xl object-cover border border-white/10" />
                  ) : (
                    <div className="size-16 rounded-xl bg-white/5 border border-white/10 grid place-items-center text-slate-500 text-xs">
                      Logo
                    </div>
                  )}
                  <input value={form.logo_url} onChange={set("logo_url")} disabled={isLoading} className={inputCls} placeholder="https://..." />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={labelCls}>Nome Fantasia *</label>
                  <input value={form.fantasy_name} onChange={(e) => { set("fantasy_name")(e); if (!form.name) setForm((f) => ({ ...f, name: e.target.value })); }} disabled={isLoading} className={inputCls} placeholder="Como o cliente conhece" />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Razão Social</label>
                  <input value={form.legal_name} onChange={set("legal_name")} disabled={isLoading} className={inputCls} placeholder="Nome jurídico" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className={labelCls}>CNPJ</label>
                  <input value={form.cnpj} onChange={set("cnpj")} disabled={isLoading} className={inputCls} placeholder="00.000.000/0000-00" />
                </div>
              </div>
            </div>

            {/* Contato */}
            <div className={cardCls}>
              <div className="flex items-center gap-2">
                <Phone className="size-4 text-accent-neon" />
                <h3 className="text-white font-semibold">Contato</h3>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={labelCls}>WhatsApp</label>
                  <input value={form.whatsapp} onChange={set("whatsapp")} disabled={isLoading} className={inputCls} placeholder="(11) 90000-0000" />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Telefone</label>
                  <input value={form.phone} onChange={set("phone")} disabled={isLoading} className={inputCls} placeholder="(11) 0000-0000" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className={labelCls}>E-mail</label>
                  <input type="email" value={form.email} onChange={set("email")} disabled={isLoading} className={inputCls} placeholder="contato@empresa.com" />
                </div>
              </div>
            </div>

            {/* Endereço */}
            <div className={cardCls}>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-accent-orange" />
                <h3 className="text-white font-semibold">Endereço</h3>
              </div>
              <div className="grid sm:grid-cols-6 gap-4">
                <div className="space-y-2 sm:col-span-2">
                  <label className={labelCls}>CEP</label>
                  <input value={form.cep} onChange={set("cep")} disabled={isLoading} className={inputCls} placeholder="00000-000" />
                </div>
                <div className="space-y-2 sm:col-span-4">
                  <label className={labelCls}>Endereço (rua / avenida)</label>
                  <input value={form.address} onChange={set("address")} disabled={isLoading} className={inputCls} placeholder="Av. Paulista" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className={labelCls}>Número</label>
                  <input value={form.address_number} onChange={set("address_number")} disabled={isLoading} className={inputCls} placeholder="123" />
                </div>
                <div className="space-y-2 sm:col-span-4">
                  <label className={labelCls}>Bairro</label>
                  <input value={form.neighborhood} onChange={set("neighborhood")} disabled={isLoading} className={inputCls} placeholder="Centro" />
                </div>
                <div className="space-y-2 sm:col-span-4">
                  <label className={labelCls}>Cidade</label>
                  <input value={form.city} onChange={set("city")} disabled={isLoading} className={inputCls} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className={labelCls}>Estado</label>
                  <input value={form.state} onChange={set("state")} disabled={isLoading} className={inputCls} placeholder="UF" />
                </div>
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
            </div>

            {/* Funcionamento */}
            <div className={cardCls}>
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-accent-blue" />
                <h3 className="text-white font-semibold">Funcionamento</h3>
              </div>
              <div className="space-y-2">
                <label className={labelCls}>Horário de funcionamento</label>
                <input
                  value={form.business_hours}
                  onChange={set("business_hours")}
                  disabled={isLoading}
                  className={inputCls}
                  placeholder="Ex.: 09h às 18h"
                />
              </div>
              <div className="space-y-2">
                <label className={labelCls}>Dias da semana</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { k: "seg", l: "Seg" },
                    { k: "ter", l: "Ter" },
                    { k: "qua", l: "Qua" },
                    { k: "qui", l: "Qui" },
                    { k: "sex", l: "Sex" },
                    { k: "sab", l: "Sáb" },
                    { k: "dom", l: "Dom" },
                  ].map((d) => {
                    const active = form.business_days.includes(d.k);
                    return (
                      <button
                        key={d.k}
                        type="button"
                        onClick={() => toggleDay(d.k)}
                        className={
                          "px-4 py-2 rounded-xl border text-sm transition " +
                          (active
                            ? "bg-accent-blue/20 border-accent-blue/40 text-accent-blue"
                            : "bg-white/[0.03] border-white/5 text-slate-400 hover:text-white")
                        }
                      >
                        {d.l}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <button
                onClick={() => save.mutate()}
                disabled={save.isPending || !(form.fantasy_name.trim() || form.name.trim())}
                className="px-5 py-2.5 rounded-xl bg-gradient-brand text-white font-medium hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
              >
                {save.isPending && <Loader2 className="size-4 animate-spin" />}
                Salvar cadastro
              </button>
            </div>
          </TabsContent>

          {/* ============ PREFERÊNCIAS ============ */}
          <TabsContent value="preferencias" className="space-y-6 mt-6">
            <PageHeader title="Preferências gerais" description="Configurações do programa de fidelidade e dos níveis de frequência." />

            <div className={cardCls}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={labelCls}>Nome do programa</label>
                  <input value={prefs.program_name} onChange={(e) => setPrefs({ ...prefs, program_name: e.target.value })} className={inputCls} />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Nome da moeda</label>
                  <input value={prefs.currency_name} onChange={(e) => setPrefs({ ...prefs, currency_name: e.target.value })} className={inputCls} placeholder="Pontos" />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Pontos por visita</label>
                  <input type="number" min={0} value={prefs.points_per_visit} onChange={(e) => setPrefs({ ...prefs, points_per_visit: Number(e.target.value) })} className={inputCls} />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Pontos por compra (por R$ 1,00)</label>
                  <input type="number" min={0} step="0.1" value={prefs.points_per_purchase} onChange={(e) => setPrefs({ ...prefs, points_per_purchase: Number(e.target.value) })} className={inputCls} />
                </div>
              </div>
            </div>

            <div className={cardCls}>
              <div className="flex items-center gap-2">
                <Award className="size-4 text-accent-orange" />
                <h3 className="text-white font-semibold">Categorias de frequência</h3>
              </div>
              <p className="text-xs text-slate-400 -mt-2">Quantidade mínima de visitas para alcançar cada nível.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {([
                  { k: "bronze" as const, label: "Bronze", color: "text-amber-400" },
                  { k: "silver" as const, label: "Prata", color: "text-slate-300" },
                  { k: "gold" as const, label: "Ouro", color: "text-yellow-300" },
                  { k: "diamond" as const, label: "Diamante", color: "text-cyan-300" },
                ]).map((t) => (
                  <div key={t.k} className="space-y-2">
                    <label className={`${labelCls} ${t.color}`}>{t.label}</label>
                    <input
                      type="number"
                      min={0}
                      value={prefs.tiers[t.k]}
                      onChange={(e) => setPrefs({ ...prefs, tiers: { ...prefs.tiers, [t.k]: Number(e.target.value) } })}
                      className={inputCls}
                    />
                    <p className="text-[11px] text-slate-500">visitas mínimas</p>
                  </div>
                ))}
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-white font-semibold">Aparência e idioma</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={labelCls}>Idioma</label>
                  <select value={prefs.language} onChange={(e) => setPrefs({ ...prefs, language: e.target.value })} className={inputCls}>
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="en-US">English (US)</option>
                    <option value="es-ES">Español</option>
                  </select>
                  <p className="text-[11px] text-slate-500">Estrutura preparada — tradução completa em breve.</p>
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Tema</label>
                  <select value={prefs.theme} onChange={(e) => setPrefs({ ...prefs, theme: e.target.value })} className={inputCls}>
                    <option value="dark">Escuro</option>
                    <option value="light">Claro</option>
                    <option value="system">Sistema</option>
                  </select>
                  <p className="text-[11px] text-slate-500">Estrutura preparada — alternância visual em breve.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => savePrefs.mutate()}
              disabled={savePrefs.isPending}
              className="px-5 py-2.5 rounded-xl bg-gradient-brand text-white font-medium hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
            >
              {savePrefs.isPending && <Loader2 className="size-4 animate-spin" />}
              Salvar preferências
            </button>
          </TabsContent>

          {/* ============ SEGURANÇA ============ */}
          <TabsContent value="seguranca" className="space-y-6 mt-6">
            <PageHeader title="Segurança" description="Altere sua senha de acesso ao painel." />
            <div className={cardCls}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={labelCls}>Nova senha</label>
                  <input type="password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} className={inputCls} placeholder="Mínimo 8 caracteres" />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Confirmar nova senha</label>
                  <input type="password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} className={inputCls} />
                </div>
              </div>
              <button
                onClick={changePassword}
                disabled={pwdSaving || !pwd.next || !pwd.confirm}
                className="px-5 py-2.5 rounded-xl bg-gradient-brand text-white font-medium hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
              >
                {pwdSaving && <Loader2 className="size-4 animate-spin" />}
                Alterar senha
              </button>
            </div>

            <PageHeader title="Notificações push" description="Receba alertas no navegador quando algo importante acontecer." />
            <div className={cardCls}>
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
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
