import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Download, RefreshCw, Wifi, WifiOff, Gift, Clock, Ticket, MapPin, Phone, Calendar, ScrollText, Megaphone, Store, Smartphone, Share, CheckCircle2, Apple, Wallet } from "lucide-react";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { PremiumWalletCard } from "@/components/loopin/PremiumWalletCard";
import {
  getCardSnapshotByToken, listHistoryByCard, listRewardsByCard, listVisitsByCard, listCampaignsByCard,
  type CardSnapshot, type CardHistoryRow, type CardRewardRow, type CardVisitRow, type CardCampaignRow,
} from "@/lib/enrollment.functions";
import { listVouchersByCard, redeemReward, type VoucherRow } from "@/lib/vouchers.functions";

export const Route = createFileRoute("/w/$token")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Meu cartão fidelidade — Loopin" },
      { name: "description", content: "Cartão fidelidade digital sincronizado automaticamente." },
      { name: "theme-color", content: "#070914" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Loopin" },
      { name: "mobile-web-app-capable", content: "yes" },
    ],
    links: [
      { rel: "apple-touch-icon", href: "/icon-192.png" },
    ],
  }),
  component: PublicWallet,
});

type Platform = "ios" | "android" | "other";
function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "other";
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // iOS Safari
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

type BipEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const cacheKey = (token: string) => `loopin:wallet:${token}`;

function PublicWallet() {
  const { token } = Route.useParams();
  const fetchSnap = useServerFn(getCardSnapshotByToken);
  const fetchHistory = useServerFn(listHistoryByCard);
  const fetchRewards = useServerFn(listRewardsByCard);
  const fetchVisits = useServerFn(listVisitsByCard);
  const fetchCampaigns = useServerFn(listCampaignsByCard);
  const fetchVouchers = useServerFn(listVouchersByCard);
  const redeem = useServerFn(redeemReward);

  const [snap, setSnap] = useState<CardSnapshot | null>(null);
  const [history, setHistory] = useState<CardHistoryRow[]>([]);
  const [rewards, setRewards] = useState<CardRewardRow[]>([]);
  const [visits, setVisits] = useState<CardVisitRow[]>([]);
  const [campaigns, setCampaigns] = useState<CardCampaignRow[]>([]);
  const [vouchers, setVouchers] = useState<VoucherRow[]>([]);
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [platform, setPlatform] = useState<Platform>("other");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [installEvt, setInstallEvt] = useState<BipEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // hydrate from cache for offline-first
  useEffect(() => {
    setPlatform(detectPlatform());
    setInstalled(isStandalone());
    try {
      const raw = localStorage.getItem(cacheKey(token));
      if (raw) {
        const cached = JSON.parse(raw) as { snap: CardSnapshot; history: CardHistoryRow[]; rewards: CardRewardRow[]; vouchers: VoucherRow[]; visits?: CardVisitRow[]; campaigns?: CardCampaignRow[] };
        setSnap(cached.snap); setHistory(cached.history ?? []);
        setRewards(cached.rewards ?? []); setVouchers(cached.vouchers ?? []);
        setVisits(cached.visits ?? []); setCampaigns(cached.campaigns ?? []);
      }
    } catch { /* ignore */ }
  }, [token]);

  // Dynamic per-user manifest so "Adicionar à tela inicial" abre direto no cartão.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const name = snap?.establishmentName ? `${snap.establishmentName} · Loopin` : "Loopin";
    const origin = window.location.origin;
    const manifest = {
      name,
      short_name: snap?.establishmentName?.slice(0, 12) ?? "Loopin",
      description: "Seu cartão fidelidade digital.",
      start_url: `${origin}/w/${token}`,
      scope: `${origin}/w/`,
      id: `/w/${token}`,
      display: "standalone",
      orientation: "portrait",
      background_color: "#070914",
      theme_color: "#070914",
      icons: [
        { src: `${origin}/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
        { src: `${origin}/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
        { src: `${origin}/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "maskable" },
        { src: `${origin}/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    };
    // data: URL em vez de blob: — Chromium bloqueia manifest blob: para instalação.
    const url =
      "data:application/manifest+json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(manifest));
    let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"][data-loopin-client="1"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "manifest";
      link.setAttribute("data-loopin-client", "1");
      document.head.appendChild(link);
    }
    // manifests com credenciais garantem que ícones same-origin carreguem.
    link.setAttribute("crossorigin", "use-credentials");
    link.href = url;
    if (import.meta.env.DEV) console.info("[pwa] manifest injetado", manifest);
  }, [token, snap?.establishmentName]);

  // Registra o service worker para tornar o Mini App instalável no Android/Chrome.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      if (import.meta.env.DEV) console.warn("[pwa] serviceWorker indisponível");
      return;
    }
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((reg) => {
        if (import.meta.env.DEV) console.info("[pwa] service worker registrado", reg.scope);
      })
      .catch((err) => console.warn("[pwa] falha ao registrar SW", err));
  }, []);

  // Captura beforeinstallprompt (Android/desktop) e instalação concluída.
  useEffect(() => {
    const onBip = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as BipEvent);
      if (import.meta.env.DEV) console.info("[pwa] beforeinstallprompt capturado");
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvt(null);
      if (import.meta.env.DEV) console.info("[pwa] appinstalled");
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    if (import.meta.env.DEV) {
      console.info("[pwa] standalone?", isStandalone(), "· plataforma:", detectPlatform());
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const refresh = useCallback(async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    setSyncing(true);
    try {
      const s = await fetchSnap({ data: { token } });
      const [h2, r2, v2, vis, camp] = await Promise.all([
        fetchHistory({ data: { cardId: s.cardId } }),
        fetchRewards({ data: { cardId: s.cardId } }),
        fetchVouchers({ data: { cardId: s.cardId } }),
        fetchVisits({ data: { cardId: s.cardId } }),
        fetchCampaigns({ data: { cardId: s.cardId } }),
      ]);
      setSnap(s); setHistory(h2); setRewards(r2); setVouchers(v2); setVisits(vis); setCampaigns(camp);
      try {
        localStorage.setItem(cacheKey(token), JSON.stringify({ snap: s, history: h2, rewards: r2, vouchers: v2, visits: vis, campaigns: camp }));
      } catch { /* ignore */ }
    } catch (e) {
      console.error("[wallet] refresh", e);
    } finally {
      setSyncing(false);
    }
  }, [token, fetchSnap, fetchHistory, fetchRewards, fetchVouchers, fetchVisits, fetchCampaigns]);

  useEffect(() => { refresh(); }, [refresh]);

  // auto-sync periodically + on visibility/online
  useEffect(() => {
    const onOnline = () => { setOnline(true); refresh(); };
    const onOffline = () => setOnline(false);
    const onVis = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    document.addEventListener("visibilitychange", onVis);
    const t = window.setInterval(refresh, 60_000);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(t);
    };
  }, [refresh]);

  const doRedeem = async (reward: CardRewardRow) => {
    if (!snap || busyId) return;
    if (snap.points < reward.costPoints) { toast.error("Pontos insuficientes."); return; }
    if (!confirm(`Resgatar "${reward.name}" por ${reward.costPoints} pontos?`)) return;
    setBusyId(reward.id);
    try {
      const v = await redeem({ data: { cardId: snap.cardId, rewardId: reward.id } });
      toast.success("Voucher emitido!", { description: v.rewardName });
      refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Falha ao resgatar."); }
    finally { setBusyId(null); }
  };

  const installToHome = async () => {
    if (installEvt) {
      try {
        await installEvt.prompt();
        const choice = await installEvt.userChoice;
        if (choice.outcome === "accepted") setInstalled(true);
        setInstallEvt(null);
        return;
      } catch { /* fallthrough */ }
    }
    toast(
      platform === "ios"
        ? "Para instalar no iPhone"
        : "Para instalar na tela inicial",
      {
        description:
          platform === "ios"
            ? "Toque em Compartilhar e em 'Adicionar à Tela de Início'."
            : "Abra o menu do navegador e toque em 'Adicionar à tela inicial'.",
      },
    );
  };

  if (!snap) {
    return (
      <div className="min-h-screen bg-space-950 grid place-items-center text-slate-400 text-sm">
        Carregando seu cartão…
      </div>
    );
  }

  const cardNumber = "•••• " + snap.publicToken.replace(/-/g, "").slice(-4).toUpperCase();
  const showInstall = !installed;
  const est = snap.establishment;
  const rules = snap.programRules;

  return (
    <div className="min-h-[100dvh] relative bg-space-950">
      <AmbientGlows />
      <div
        className="relative max-w-md mx-auto px-4 sm:px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] space-y-5"
      >
        <header className="flex items-center justify-between text-xs text-slate-400">
          <span>Loopin · Fidelidade</span>
          <div className="inline-flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5">
              {online ? <Wifi className="size-3.5 text-accent-neon" /> : <WifiOff className="size-3.5 text-amber-400" />}
              {online ? (syncing ? "Sincronizando…" : "Sincronizado") : "Offline"}
            </span>
            <button
              type="button"
              onClick={refresh}
              disabled={!online || syncing}
              aria-label="Atualizar"
              className="size-7 rounded-full bg-white/5 border border-white/10 grid place-items-center text-slate-200 disabled:opacity-40"
            >
              <RefreshCw className={"size-3.5 " + (syncing ? "animate-spin" : "")} />
            </button>
          </div>
        </header>

        <PremiumWalletCard
          establishmentName={snap.establishmentName}
          customerName={snap.customerName}
          points={snap.points}
          tier={snap.tier}
          cardNumber={cardNumber}
          qrPayload={`LOOPIN:C:${snap.cardId}`}
          design={snap.design}
        />

        {/* Mini App — destaque de instalação */}
        {showInstall ? (
          <section className="rounded-2xl p-4 bg-gradient-to-br from-white/[0.08] to-white/[0.03] border border-white/15 shadow-lg space-y-3">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-xl bg-white/10 border border-white/10 grid place-items-center shrink-0">
                <Smartphone className="size-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">📲 Mini App</p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Instale o Mini App para acessar rapidamente seu cartão de fidelidade.
                </p>
              </div>
            </div>
            <button
              onClick={installToHome}
              className="w-full py-3 rounded-xl bg-white text-space-950 font-semibold inline-flex items-center justify-center gap-2"
            >
              <Download className="size-4" /> Adicionar à tela inicial
            </button>
            {platform === "ios" && (
              <p className="text-[11px] text-slate-300 inline-flex items-start gap-1.5 leading-snug">
                <Share className="size-3.5 mt-0.5 shrink-0" />
                Toque em <strong className="text-white mx-1">Compartilhar</strong> e depois em
                <strong className="text-white ml-1">Adicionar à Tela de Início</strong>.
              </p>
            )}
          </section>
        ) : (
          <div className="rounded-2xl p-3 bg-white/[0.04] border border-white/10 inline-flex items-center gap-2 w-full">
            <CheckCircle2 className="size-4 text-accent-neon" />
            <span className="text-sm text-white font-medium">Mini App instalado</span>
          </div>
        )}

        {/* Carteiras nativas — em breve */}
        <section className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl p-3 bg-white/[0.03] border border-white/10 text-left opacity-70">
            <div className="inline-flex items-center gap-2 text-white text-xs font-medium">
              <Apple className="size-4" /> Apple Wallet
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Em breve</p>
          </div>
          <div className="rounded-2xl p-3 bg-white/[0.03] border border-white/10 text-left opacity-70">
            <div className="inline-flex items-center gap-2 text-white text-xs font-medium">
              <Wallet className="size-4" /> Google Wallet
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Em breve</p>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-3 gap-2">
          <Stat label="Pontos" value={snap.points.toLocaleString("pt-BR")} />
          <Stat label="Visitas" value={String(snap.visits)} />
          <Stat label="Categoria" value={snap.tier} />
        </section>

        {/* Vouchers */}
        {vouchers.length > 0 && (
          <Section icon={<Ticket className="size-4" />} title="Meus vouchers">
            <div className="space-y-2">
              {vouchers.slice(0, 5).map((v) => (
                <div key={v.id} className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{v.rewardName}</p>
                    <p className="text-[11px] text-slate-500">{v.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Rewards */}
        <Section icon={<Gift className="size-4" />} title="Prêmios disponíveis">
          {rewards.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhum prêmio cadastrado ainda.</p>
          ) : (
            <div className="space-y-2">
              {rewards.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{r.name}</p>
                    <p className="text-[11px] text-slate-500">{r.costPoints} pontos</p>
                  </div>
                  <button
                    onClick={() => doRedeem(r)}
                    disabled={busyId === r.id || snap.points < r.costPoints}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white text-space-950 disabled:opacity-40">
                    Resgatar
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Histórico de pontos */}
        <Section icon={<Clock className="size-4" />} title="Histórico de pontos">
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">Sem movimentações ainda.</p>
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white">{h.type}</p>
                    <p className="text-[11px] text-slate-500">{new Date(h.createdAt).toLocaleString("pt-BR")}</p>
                  </div>
                  <p className={"text-sm font-semibold " + (h.amount >= 0 ? "text-accent-neon" : "text-rose-400")}>
                    {h.amount >= 0 ? "+" : ""}{h.amount}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Histórico de visitas */}
        <Section icon={<Calendar className="size-4" />} title="Histórico de visitas">
          {visits.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma visita registrada ainda.</p>
          ) : (
            <div className="space-y-2">
              {visits.map((v) => (
                <div key={v.id} className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
                  <p className="text-sm text-white">{new Date(v.createdAt).toLocaleString("pt-BR")}</p>
                  {v.note && <p className="text-[11px] text-slate-500 truncate ml-3">{v.note}</p>}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Campanhas */}
        <Section icon={<Megaphone className="size-4" />} title="Campanhas">
          {campaigns.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma campanha ativa no momento.</p>
          ) : (
            <div className="space-y-2">
              {campaigns.map((c) => (
                <a key={c.id} href={c.url ?? "#"} target={c.url ? "_blank" : undefined} rel="noreferrer"
                  className="block p-3 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.06]">
                  <p className="text-sm text-white font-medium">{c.title}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{c.body}</p>
                </a>
              ))}
            </div>
          )}
        </Section>

        {/* Regras do programa */}
        <Section icon={<ScrollText className="size-4" />} title="Regras do programa">
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 space-y-1.5">
            <p><span className="text-slate-500">Programa:</span> {rules.programName}</p>
            <p><span className="text-slate-500">Moeda:</span> {rules.currencyName}</p>
            <p><span className="text-slate-500">Pontos por visita:</span> {rules.pointsPerVisit}</p>
            <p><span className="text-slate-500">Pontos por R$ gasto:</span> {rules.pointsPerPurchase}</p>
            <p className="pt-1 text-slate-500">Categorias por nº de visitas:</p>
            <p>Bronze {rules.tiers.bronze}+ · Prata {rules.tiers.silver}+ · Ouro {rules.tiers.gold}+ · Diamante {rules.tiers.diamond}+</p>
          </div>
        </Section>

        {/* Informações do estabelecimento */}
        <Section icon={<Store className="size-4" />} title="Informações do estabelecimento">
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 space-y-2">
            <p className="text-sm text-white font-medium">{snap.establishmentName}</p>
            {est.description && <p className="text-slate-400">{est.description}</p>}
            {est.formattedAddress || est.address ? (
              <p className="inline-flex items-start gap-1.5"><MapPin className="size-3.5 mt-0.5 shrink-0" /> {est.formattedAddress ?? est.address}</p>
            ) : null}
            {est.phone && <p className="inline-flex items-center gap-1.5"><Phone className="size-3.5" /> {est.phone}</p>}
            {est.whatsapp && (
              <p>
                <a href={`https://wa.me/${est.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-accent-neon">WhatsApp · {est.whatsapp}</a>
              </p>
            )}
            {est.businessHours && <p className="text-slate-400 whitespace-pre-line">{est.businessHours}</p>}
          </div>
        </Section>

        <p className="text-center text-[10px] text-slate-600 pt-4">
          Identificador permanente · {snap.publicToken.slice(0, 8)}…
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 text-center">
      <p className="text-[10px] uppercase tracking-widest text-slate-500">{label}</p>
      <p className="text-base font-semibold text-white mt-0.5 truncate">{value}</p>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs uppercase tracking-widest text-slate-400 font-semibold inline-flex items-center gap-2">
        {icon} {title}
      </h3>
      {children}
    </section>
  );
}