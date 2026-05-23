import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Smartphone, Apple, Share, Plus, CheckCircle2, Bell, MapPin,
  Wallet as WalletIcon, Sparkles, Download, RefreshCw, ChevronRight,
  Monitor, ShieldCheck, Zap,
} from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/instalar")({
  head: () => ({ meta: [{ title: "Instalar Loopin — PWA" }] }),
  component: InstallPage,
});

type Platform = "ios" | "android" | "desktop";

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

type DeferredPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function InstallPage() {
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [deferred, setDeferred] = useState<DeferredPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [pushOk, setPushOk] = useState(false);
  const [geoOk, setGeoOk] = useState(false);
  const [walletOk, setWalletOk] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      // @ts-expect-error iOS Safari
      window.navigator.standalone === true;
    if (standalone) setInstalled(true);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as DeferredPrompt);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const triggerInstall = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setDeferred(null);
  };

  const requestPush = async () => {
    try {
      const p = await Notification.requestPermission();
      setPushOk(p === "granted");
    } catch { /* ignore */ }
  };
  const requestGeo = () => {
    navigator.geolocation?.getCurrentPosition(
      () => setGeoOk(true),
      () => setGeoOk(false),
      { timeout: 6000 }
    );
  };

  const meta = useMemo(() => ({
    ios: { label: "iPhone · Safari", icon: Apple, accent: "from-slate-200/30 to-slate-500/10" },
    android: { label: "Android · Chrome", icon: Smartphone, accent: "from-accent-neon/30 to-emerald-500/10" },
    desktop: { label: "Desktop", icon: Monitor, accent: "from-accent-blue/30 to-indigo-500/10" },
  }[platform]), [platform]);
  const Icon = meta.icon;

  return (
    <>
      <TopBar title="Instalar o Loopin" subtitle="Tutorial inteligente de instalação por dispositivo." />
      <div className="p-6 md:p-10 space-y-10">
        <PageHeader
          title="Tenha o Loopin na tela inicial"
          description="Detecção automática de dispositivo, tutorial visual passo a passo e ativação de notificações, geolocalização e Wallet em segundos."
          action={
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/5 border border-white/10">
              <span className={cn("size-1.5 rounded-full", installed ? "bg-accent-neon animate-pulse" : "bg-accent-orange")} />
              <span className="text-xs text-slate-300">
                {installed ? "App instalado" : "Pronto para instalar"}
              </span>
            </div>
          }
        />

        {/* Device selector */}
        <section className="grid md:grid-cols-3 gap-4">
          {(["ios", "android", "desktop"] as Platform[]).map((p) => {
            const m = { ios: { l: "iPhone", i: Apple }, android: { l: "Android", i: Smartphone }, desktop: { l: "Desktop", i: Monitor } }[p];
            const I = m.i;
            const active = platform === p;
            return (
              <button key={p} onClick={() => setPlatform(p)}
                className={cn(
                  "relative overflow-hidden rounded-2xl p-5 text-left border transition",
                  active ? "border-white/20 bg-white/[0.06]" : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                )}>
                {active && <div className="absolute inset-0 bg-gradient-aurora opacity-10 pointer-events-none" />}
                <div className="flex items-center justify-between relative">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-white/5 border border-white/10 grid place-items-center">
                      <I className="size-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{m.l}</p>
                      <p className="text-[11px] text-slate-500">
                        {p === "ios" ? "Safari iOS" : p === "android" ? "Chrome / Edge" : "Chrome / Edge / Brave"}
                      </p>
                    </div>
                  </div>
                  {active && <CheckCircle2 className="size-4 text-accent-neon" />}
                </div>
              </button>
            );
          })}
        </section>

        {/* Main install flow */}
        <section className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8">
          {/* Steps */}
          <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-white/[0.03] p-8">
            <div className={cn("absolute -top-24 -right-24 size-72 rounded-full blur-3xl bg-gradient-to-br", meta.accent)} />
            <div className="relative space-y-6">
              <div className="flex items-center gap-3">
                <div className="size-11 rounded-2xl bg-white/5 border border-white/10 grid place-items-center">
                  <Icon className="size-5 text-white" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Detectado</p>
                  <p className="text-white font-semibold">{meta.label}</p>
                </div>
              </div>

              {platform === "ios" && <IOSSteps />}
              {platform === "android" && <AndroidSteps onInstall={triggerInstall} canPrompt={!!deferred} />}
              {platform === "desktop" && <DesktopSteps onInstall={triggerInstall} canPrompt={!!deferred} />}

              <div className="pt-4 border-t border-white/5 flex flex-wrap gap-3">
                <button onClick={() => setInstalled(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
                  <CheckCircle2 className="size-4" /> Já instalei
                </button>
                <button onClick={() => location.reload()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 text-sm font-semibold text-white rounded-full hover:bg-white/10 transition">
                  <RefreshCw className="size-4" /> Verificar novamente
                </button>
              </div>
            </div>
          </div>

          {/* Phone preview */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-aurora opacity-20 blur-3xl rounded-full" />
            <div className="relative mx-auto w-[280px] h-[560px] rounded-[44px] border-[10px] border-space-800 bg-gradient-to-br from-space-900 via-space-950 to-accent-blue/20 shadow-2xl overflow-hidden">
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full" />
              <div className="absolute inset-0 p-5 pt-12 flex flex-col">
                <div className="grid grid-cols-4 gap-3">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="aspect-square rounded-xl bg-white/5 border border-white/10" />
                  ))}
                  <div className="aspect-square rounded-xl bg-gradient-to-br from-accent-orange to-rose-500 grid place-items-center shadow-glow-orange relative">
                    <span className="text-2xl">♾️</span>
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] text-white whitespace-nowrap">Loopin</span>
                  </div>
                </div>
                <div className="mt-auto p-3 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-xl">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Sparkles className="size-3.5 text-accent-neon" />
                    <p className="text-[11px] font-semibold text-white">Loopin pronto</p>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">Push, geolocalização e Wallet sincronizados em segundo plano.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Post-install actions */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold">Pós-instalação</h3>
              <p className="text-xs text-slate-500">Ative permissões e sincronize seus cartões para experiência completa.</p>
            </div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-accent-neon">Automático</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <PostCard icon={Bell} title="Notificações" done={pushOk}
              desc="Receba campanhas, pontos e ofertas em tempo real."
              cta="Habilitar push" onClick={requestPush} />
            <PostCard icon={MapPin} title="Geolocalização" done={geoOk}
              desc="Push automático ao entrar em estabelecimentos parceiros."
              cta="Permitir localização" onClick={requestGeo} />
            <PostCard icon={Zap} title="Campanhas automáticas" done={installed}
              desc="Ativadas assim que o app é instalado e logado."
              cta="Ativadas" onClick={() => {}} />
            <PostCard icon={RefreshCw} title="Sincronizar cartões" done={walletOk}
              desc="Atualiza todos os Wallet Cards multiempresa."
              cta="Sincronizar agora" onClick={() => setWalletOk(true)} />
          </div>
        </section>

        {/* Wallet boost */}
        <section className="grid md:grid-cols-2 gap-5">
          <WalletBoost
            kind="apple"
            highlighted={platform === "ios"}
          />
          <WalletBoost
            kind="google"
            highlighted={platform === "android"}
          />
        </section>

        <section className="rounded-3xl border border-white/5 bg-white/[0.02] p-6 flex flex-wrap items-center gap-4 justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-accent-neon/10 grid place-items-center">
              <ShieldCheck className="size-5 text-accent-neon" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Instalação 100% segura</p>
              <p className="text-xs text-slate-500">Sem app store — instala direto do navegador, atualiza sozinho.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Download className="size-4" /> &lt; 2 MB · Funciona offline · Splash screen nativa
          </div>
        </section>
      </div>
    </>
  );
}

/* -------------------------- Steps -------------------------- */

function Step({ n, title, desc, icon: I }: { n: number; title: string; desc: React.ReactNode; icon: React.ElementType }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="size-9 rounded-full bg-gradient-aurora text-space-950 grid place-items-center text-sm font-bold shadow-glow-orange">
          {n}
        </div>
        <div className="flex-1 w-px bg-white/10 my-2" />
      </div>
      <div className="pb-6 flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <I className="size-4 text-accent-neon" />
          <p className="text-sm font-semibold text-white">{title}</p>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function IOSSteps() {
  return (
    <div>
      <Step n={1} icon={Share} title="Toque em Compartilhar"
        desc={<>No Safari, toque no ícone <span className="inline-flex items-center justify-center size-5 rounded bg-white/10 border border-white/10 mx-1"><Share className="size-3" /></span> na barra inferior.</>} />
      <Step n={2} icon={Plus} title="Adicionar à Tela de Início"
        desc="Role a folha de compartilhamento e selecione “Adicionar à Tela de Início”." />
      <Step n={3} icon={CheckCircle2} title="Confirmar instalação"
        desc="Toque em “Adicionar” no canto superior direito. O ícone Loopin aparecerá na sua home." />
    </div>
  );
}

function AndroidSteps({ onInstall, canPrompt }: { onInstall: () => void; canPrompt: boolean }) {
  return (
    <div>
      <div className="mb-5 p-4 rounded-2xl bg-gradient-to-br from-accent-neon/10 to-emerald-500/5 border border-accent-neon/20">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white">Instalação automática</p>
            <p className="text-[11px] text-slate-400">Chrome e Edge instalam o Loopin com um toque.</p>
          </div>
          <button onClick={onInstall} disabled={!canPrompt}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent-neon text-space-950 text-sm font-bold rounded-full hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
            <Download className="size-4" /> Instalar
          </button>
        </div>
        {!canPrompt && (
          <p className="text-[10px] text-slate-500 mt-2">
            Se o botão não responder, abra o menu do navegador e toque em <span className="text-white">“Instalar app”</span>.
          </p>
        )}
      </div>
      <Step n={1} icon={ChevronRight} title="Abrir menu do navegador"
        desc="Caso o popup não apareça, toque nos três pontinhos no Chrome ou Edge." />
      <Step n={2} icon={Download} title="Instalar app"
        desc="Selecione “Instalar app” ou “Adicionar à tela inicial”." />
      <Step n={3} icon={CheckCircle2} title="Confirme"
        desc="O Loopin será instalado em segundos com ícone próprio e splash screen." />
    </div>
  );
}

function DesktopSteps({ onInstall, canPrompt }: { onInstall: () => void; canPrompt: boolean }) {
  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/10">
        <p className="text-sm text-slate-300">Instale o Loopin como aplicativo no seu computador.</p>
        <button onClick={onInstall} disabled={!canPrompt}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-bold rounded-full disabled:opacity-40 disabled:cursor-not-allowed">
          <Download className="size-4" /> Instalar
        </button>
      </div>
      <Step n={1} icon={Download} title="Clique em Instalar"
        desc="Ou use o ícone de instalação na barra de endereço (Chrome/Edge/Brave)." />
      <Step n={2} icon={CheckCircle2} title="Confirme"
        desc="O Loopin abrirá em janela própria, sem abas do navegador." />
    </div>
  );
}

/* -------------------------- Cards -------------------------- */

function PostCard({ icon: I, title, desc, cta, done, onClick }:
  { icon: React.ElementType; title: string; desc: string; cta: string; done: boolean; onClick: () => void }) {
  return (
    <div className={cn(
      "rounded-2xl p-5 border transition relative overflow-hidden",
      done ? "border-accent-neon/30 bg-accent-neon/[0.05]" : "border-white/5 bg-white/[0.03]"
    )}>
      <div className="flex items-center justify-between mb-3">
        <div className={cn(
          "size-10 rounded-xl grid place-items-center",
          done ? "bg-accent-neon/15" : "bg-white/5"
        )}>
          <I className={cn("size-5", done ? "text-accent-neon" : "text-slate-300")} />
        </div>
        {done && <CheckCircle2 className="size-4 text-accent-neon" />}
      </div>
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="text-[11px] text-slate-400 mt-1 mb-4 leading-relaxed">{desc}</p>
      <button onClick={onClick} disabled={done}
        className={cn(
          "w-full text-xs font-semibold py-2 rounded-full transition",
          done ? "bg-white/5 text-slate-400 cursor-default"
               : "bg-white text-space-950 hover:bg-slate-200"
        )}>
        {done ? "Ativo" : cta}
      </button>
    </div>
  );
}

function WalletBoost({ kind, highlighted }: { kind: "apple" | "google"; highlighted: boolean }) {
  const isApple = kind === "apple";
  return (
    <div className={cn(
      "relative overflow-hidden rounded-3xl p-6 border",
      highlighted ? "border-white/20 bg-white/[0.05]" : "border-white/5 bg-white/[0.02]"
    )}>
      {highlighted && <div className="absolute inset-0 bg-gradient-aurora opacity-10 pointer-events-none" />}
      <div className="relative flex items-start gap-4">
        <div className="size-12 rounded-2xl bg-white text-space-950 grid place-items-center shrink-0">
          {isApple ? <Apple className="size-6" /> : <WalletIcon className="size-6" />}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-semibold text-white">
              {isApple ? "Adicionar à Apple Wallet" : "Adicionar ao Google Wallet"}
            </p>
            {highlighted && <span className="text-[9px] uppercase tracking-widest text-accent-neon font-bold">Recomendado</span>}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            {isApple
              ? "Complemento rápido ao PWA: cartão fidelidade direto no app Wallet do iPhone."
              : "Cartão fidelidade no Google Wallet sincronizado com o PWA Loopin."}
          </p>
          <button className={cn(
            "inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition",
            highlighted ? "bg-white text-space-950 hover:bg-slate-200" : "bg-white/5 border border-white/10 text-white hover:bg-white/10"
          )}>
            {isApple ? <Apple className="size-3.5" /> : <Smartphone className="size-3.5" />}
            {isApple ? "Adicionar à Apple Wallet" : "Adicionar ao Google Wallet"}
          </button>
        </div>
      </div>
    </div>
  );
}