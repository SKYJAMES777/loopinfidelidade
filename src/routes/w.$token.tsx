import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Apple, Smartphone, RefreshCw, Wifi, WifiOff, Gift, Clock, Ticket } from "lucide-react";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { PremiumWalletCard } from "@/components/loopin/PremiumWalletCard";
import {
  getCardSnapshotByToken, listHistoryByCard, listRewardsByCard,
  type CardSnapshot, type CardHistoryRow, type CardRewardRow,
} from "@/lib/enrollment.functions";
import { listVouchersByCard, redeemReward, type VoucherRow } from "@/lib/vouchers.functions";

export const Route = createFileRoute("/w/$token")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Meu cartão fidelidade — Loopin" },
    { name: "description", content: "Cartão fidelidade digital sincronizado automaticamente." },
    { name: "theme-color", content: "#070914" },
  ] }),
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

const cacheKey = (token: string) => `loopin:wallet:${token}`;

function PublicWallet() {
  const { token } = Route.useParams();
  const fetchSnap = useServerFn(getCardSnapshotByToken);
  const fetchHistory = useServerFn(listHistoryByCard);
  const fetchRewards = useServerFn(listRewardsByCard);
  const fetchVouchers = useServerFn(listVouchersByCard);
  const redeem = useServerFn(redeemReward);

  const [snap, setSnap] = useState<CardSnapshot | null>(null);
  const [history, setHistory] = useState<CardHistoryRow[]>([]);
  const [rewards, setRewards] = useState<CardRewardRow[]>([]);
  const [vouchers, setVouchers] = useState<VoucherRow[]>([]);
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [platform, setPlatform] = useState<Platform>("other");
  const [busyId, setBusyId] = useState<string | null>(null);

  // hydrate from cache for offline-first
  useEffect(() => {
    setPlatform(detectPlatform());
    try {
      const raw = localStorage.getItem(cacheKey(token));
      if (raw) {
        const cached = JSON.parse(raw) as { snap: CardSnapshot; history: CardHistoryRow[]; rewards: CardRewardRow[]; vouchers: VoucherRow[] };
        setSnap(cached.snap); setHistory(cached.history ?? []);
        setRewards(cached.rewards ?? []); setVouchers(cached.vouchers ?? []);
      }
    } catch { /* ignore */ }
  }, [token]);

  const refresh = useCallback(async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    try {
      const [s, h, r, v] = await Promise.all([
        fetchSnap({ data: { token } }),
        // history/rewards/vouchers also keyed by cardId — need snap first; do two-step:
        Promise.resolve([] as CardHistoryRow[]),
        Promise.resolve([] as CardRewardRow[]),
        Promise.resolve([] as VoucherRow[]),
      ]);
      const [h2, r2, v2] = await Promise.all([
        fetchHistory({ data: { cardId: s.cardId } }),
        fetchRewards({ data: { cardId: s.cardId } }),
        fetchVouchers({ data: { cardId: s.cardId } }),
      ]);
      setSnap(s); setHistory(h2); setRewards(r2); setVouchers(v2);
      try {
        localStorage.setItem(cacheKey(token), JSON.stringify({ snap: s, history: h2, rewards: r2, vouchers: v2 }));
      } catch { /* ignore */ }
    } catch (e) {
      console.error("[wallet] refresh", e);
    }
  }, [token, fetchSnap, fetchHistory, fetchRewards, fetchVouchers]);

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

  const addToWallet = () => {
    toast("Integração nativa em configuração", {
      description:
        platform === "ios"
          ? "Em breve: adicionar ao Apple Wallet. Por enquanto salve esta página na Tela de Início."
          : "Em breve: adicionar ao Google Wallet. Por enquanto salve esta página na Tela de Início.",
    });
  };

  if (!snap) {
    return (
      <div className="min-h-screen bg-space-950 grid place-items-center text-slate-400 text-sm">
        Carregando seu cartão…
      </div>
    );
  }

  const cardNumber = "•••• " + snap.publicToken.replace(/-/g, "").slice(-4).toUpperCase();

  return (
    <div className="min-h-screen relative bg-space-950">
      <AmbientGlows />
      <div className="relative max-w-md mx-auto px-5 pt-8 pb-24 space-y-6">
        <header className="flex items-center justify-between text-xs text-slate-400">
          <span>Loopin · Fidelidade</span>
          <span className="inline-flex items-center gap-1.5">
            {online ? <Wifi className="size-3.5 text-accent-neon" /> : <WifiOff className="size-3.5 text-amber-400" />}
            {online ? "Sincronizado" : "Offline — última versão salva"}
          </span>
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

        <div className="grid grid-cols-1 gap-2">
          {platform === "ios" && (
            <button onClick={addToWallet}
              className="w-full py-3 rounded-2xl bg-black text-white font-semibold inline-flex items-center justify-center gap-2 border border-white/10">
              <Apple className="size-4" /> Adicionar ao Apple Wallet
            </button>
          )}
          {platform === "android" && (
            <button onClick={addToWallet}
              className="w-full py-3 rounded-2xl bg-white text-space-950 font-semibold inline-flex items-center justify-center gap-2">
              <Smartphone className="size-4" /> Adicionar ao Google Wallet
            </button>
          )}
          {platform === "other" && (
            <p className="text-center text-[11px] text-slate-500">
              Abra este link no seu celular para adicionar à carteira digital.
            </p>
          )}
          <button onClick={refresh} disabled={!online}
            className="w-full py-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-200 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50">
            <RefreshCw className="size-3.5" /> Atualizar saldo
          </button>
        </div>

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

        {/* History */}
        <Section icon={<Clock className="size-4" />} title="Histórico">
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