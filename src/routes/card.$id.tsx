import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Sparkles, Gift, Clock, Wallet, Ticket, CheckCircle2, AlertCircle } from "lucide-react";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import {
  getCardSnapshot, listHistoryByCard, listRewardsByCard,
  type CardSnapshot, type CardHistoryRow, type CardRewardRow,
} from "@/lib/enrollment.functions";
import { redeemReward, listVouchersByCard, type VoucherRow } from "@/lib/vouchers.functions";

export const Route = createFileRoute("/card/$id")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Seu cartão fidelidade — Loopin" },
      { name: "description", content: "Acompanhe pontos, cashback e prêmios do seu cartão Loopin." },
    ],
  }),
  component: CardLanding,
});

function CardLanding() {
  const { id } = Route.useParams();
  const fetchSnap = useServerFn(getCardSnapshot);
  const fetchHistory = useServerFn(listHistoryByCard);
  const fetchRewards = useServerFn(listRewardsByCard);
  const fetchVouchers = useServerFn(listVouchersByCard);
  const redeem = useServerFn(redeemReward);
  const [snap, setSnap] = useState<CardSnapshot | null>(null);
  const [history, setHistory] = useState<CardHistoryRow[]>([]);
  const [rewards, setRewards] = useState<CardRewardRow[]>([]);
  const [vouchers, setVouchers] = useState<VoucherRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [s, h, r, v] = await Promise.all([
        fetchSnap({ data: { id } }),
        fetchHistory({ data: { cardId: id } }),
        fetchRewards({ data: { cardId: id } }),
        fetchVouchers({ data: { cardId: id } }),
      ]);
      setSnap(s); setHistory(h); setRewards(r); setVouchers(v);
    } catch (e) { console.error(e); setError(e instanceof Error ? e.message : "Erro"); }
  }, [id, fetchSnap, fetchHistory, fetchRewards, fetchVouchers]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (snap && canvasRef.current) {
      const payload = `LOOPIN:C:${snap.cardId}`;
      QRCode.toCanvas(canvasRef.current, payload, { width: 220, margin: 1, color: { dark: "#020617", light: "#ffffff" } })
        .catch((e) => console.error(e));
    }
  }, [snap]);

  const doRedeem = async (reward: CardRewardRow) => {
    if (busyId) return;
    if (!snap) return;
    if (snap.points < reward.costPoints) { toast.error("Pontos insuficientes."); return; }
    if (!confirm(`Resgatar "${reward.name}" por ${reward.costPoints} pontos?`)) return;
    setBusyId(reward.id);
    try {
      const v = await redeem({ data: { cardId: id, rewardId: reward.id } });
      toast.success("Voucher emitido!", { description: v.rewardName });
      refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Falha ao resgatar."); }
    finally { setBusyId(null); }
  };

  return (
    <div className="min-h-screen relative bg-space-950">
      <AmbientGlows />
      <div className="relative max-w-md mx-auto px-5 pt-8 pb-24 space-y-6">
        <header className="flex items-center justify-between">
          <Logo />
          <span className="text-[10px] uppercase tracking-widest text-slate-500">Cartão #{id.slice(0, 6)}</span>
        </header>

        {error && <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm p-3">{error}</div>}

        <article className="relative rounded-3xl overflow-hidden p-6 bg-gradient-to-br from-accent-orange via-accent-orange/70 to-accent-blue/60 text-white shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,255,255,0.25),transparent_55%)]" />
          <div className="relative">
            <div className="text-[10px] uppercase tracking-widest opacity-80">Loopin · {snap?.establishmentName ?? "cartão fidelidade"}</div>
            <h1 className="text-2xl font-bold mt-1">{snap?.customerName ?? "Seu cartão"}</h1>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <Stat label="Pontos" value={String(snap?.points ?? 0)} />
              <Stat label="Cashback" value={`R$ ${(snap?.cashback ?? 0).toFixed(2).replace(".", ",")}`} />
              <Stat label="Visitas" value={String(snap?.visits ?? 0)} />
            </div>
            <div className="mt-5 flex items-center justify-between pt-4 border-t border-white/25 gap-3">
              <div className="text-xs opacity-80">Apresente este QR no caixa</div>
              <div className="bg-white rounded-xl p-1.5 grid place-items-center">
                <canvas ref={canvasRef} className="size-24" />
              </div>
            </div>
          </div>
        </article>

        <div className="grid grid-cols-2 gap-3">
          <button disabled className="text-left rounded-2xl bg-white/[0.03] border border-white/10 p-4 opacity-60 cursor-not-allowed">
            <div className="size-9 rounded-xl bg-white/5 grid place-items-center mb-3"><Wallet className="size-4 text-accent-orange" /></div>
            <div className="text-sm font-semibold text-white">Apple Wallet</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Em breve</div>
          </button>
          <button disabled className="text-left rounded-2xl bg-white/[0.03] border border-white/10 p-4 opacity-60 cursor-not-allowed">
            <div className="size-9 rounded-xl bg-white/5 grid place-items-center mb-3"><Wallet className="size-4 text-accent-blue" /></div>
            <div className="text-sm font-semibold text-white">Google Wallet</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Em breve</div>
          </button>
        </div>

        {/* PRÊMIOS */}
        <section className="rounded-2xl bg-white/[0.03] border border-white/5 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-accent-orange text-[11px] uppercase tracking-widest font-semibold">
              <Gift className="size-3.5" /> Recompensas disponíveis
            </div>
            <span className="text-[11px] text-slate-500">{snap?.points ?? 0} pts</span>
          </div>
          {rewards.length === 0 ? (
            <p className="text-xs text-slate-500">O estabelecimento ainda não cadastrou prêmios.</p>
          ) : (
            <div className="space-y-2">
              {rewards.map((r) => {
                const canRedeem = (snap?.points ?? 0) >= r.costPoints;
                return (
                  <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="size-12 rounded-lg bg-gradient-to-br from-white/10 to-white/0 grid place-items-center shrink-0 overflow-hidden">
                      {r.imageUrl ? <img src={r.imageUrl} alt={r.name} className="size-full object-cover" /> : <Gift className="size-5 text-accent-orange/60" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white truncate">{r.name}</div>
                      <div className="text-[11px] text-slate-400">{r.costPoints} pts · válido por {r.validityDays}d</div>
                    </div>
                    <button disabled={!canRedeem || busyId === r.id} onClick={() => doRedeem(r)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-white text-space-950 text-xs font-semibold hover:bg-slate-200 transition disabled:opacity-40 disabled:cursor-not-allowed">
                      {busyId === r.id ? "…" : canRedeem ? "Resgatar" : "Faltam pts"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* VOUCHERS */}
        {vouchers.length > 0 && (
          <section className="rounded-2xl bg-white/[0.03] border border-white/5 p-5 space-y-3">
            <div className="flex items-center gap-2 text-accent-neon text-[11px] uppercase tracking-widest font-semibold">
              <Ticket className="size-3.5" /> Meus vouchers
            </div>
            <div className="space-y-2">
              {vouchers.map((v) => <VoucherCard key={v.id} v={v} />)}
            </div>
          </section>
        )}

        {/* HISTÓRICO */}
        <section className="rounded-2xl bg-white/[0.03] border border-white/5 p-5 space-y-3">
          <div className="flex items-center gap-2 text-accent-blue text-[11px] uppercase tracking-widest font-semibold">
            <Clock className="size-3.5" /> Histórico recente
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">Sem movimentação ainda.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {history.map((h) => (
                <li key={h.id} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <div className="text-white">{h.type === "EARN" ? "Pontos ganhos" : h.type === "REDEEM" ? "Resgate" : "Ajuste"}</div>
                    {h.note && <div className="text-[11px] text-slate-500">{h.note}</div>}
                  </div>
                  <div className={"font-semibold " + (h.type === "REDEEM" ? "text-red-300" : "text-accent-neon")}>
                    {h.type === "REDEEM" ? "−" : "+"}{h.amount} pts
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-white/[0.03] border border-white/5 p-5">
          <div className="flex items-center gap-2 text-accent-orange text-[11px] uppercase tracking-widest font-semibold">
            <Sparkles className="size-3.5" /> Como funciona
          </div>
          <ul className="mt-2 space-y-1 text-xs text-slate-400 list-disc pl-4">
            <li>Apresente o QR do cartão a cada compra para acumular pontos.</li>
            <li>Troque pontos por recompensas direto desta página.</li>
            <li>Cada voucher tem QR único e só pode ser usado uma vez.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2">
      <div className="text-[10px] uppercase tracking-widest opacity-70">{label}</div>
      <div className="text-sm font-bold mt-0.5">{value}</div>
    </div>
  );
}

function VoucherCard({ v }: { v: VoucherRow }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!canvasRef.current || v.status !== "AVAILABLE") return;
    QRCode.toCanvas(canvasRef.current, `LOOPIN:V:${v.token}`, { width: 140, margin: 1, color: { dark: "#020617", light: "#ffffff" } })
      .catch(console.error);
  }, [v]);
  const expired = v.status === "EXPIRED" || new Date(v.expiresAt) < new Date();
  const used = v.status === "USED";
  return (
    <div className={"p-3 rounded-xl border " + (used || expired ? "bg-white/[0.02] border-white/5 opacity-70" : "bg-accent-neon/5 border-accent-neon/20")}>
      <div className="flex items-start gap-3">
        <div className="bg-white p-1.5 rounded-lg shrink-0">
          {v.status === "AVAILABLE"
            ? <canvas ref={canvasRef} className="size-20" />
            : <div className="size-20 grid place-items-center text-space-950">
                {used ? <CheckCircle2 className="size-8" /> : <AlertCircle className="size-8" />}
              </div>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white truncate">{v.rewardName}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {v.costPoints} pts · emitido {new Date(v.issuedAt).toLocaleDateString("pt-BR")}
          </div>
          <div className="text-[11px] mt-1">
            {used && <span className="text-slate-400">Utilizado em {v.usedAt ? new Date(v.usedAt).toLocaleDateString("pt-BR") : "—"}</span>}
            {expired && !used && <span className="text-red-300">Expirado</span>}
            {!used && !expired && <span className="text-accent-neon">Válido até {new Date(v.expiresAt).toLocaleDateString("pt-BR")}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}