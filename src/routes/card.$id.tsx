import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import QRCode from "qrcode";
import { Sparkles, Gift, Clock, Smartphone, Wallet } from "lucide-react";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { getCardSnapshot, type CardSnapshot } from "@/lib/enrollment.functions";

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
  const [snap, setSnap] = useState<CardSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    fetchSnap({ data: { id } })
      .then(setSnap)
      .catch((e) => { console.error(e); setError(e instanceof Error ? e.message : "Erro"); });
  }, [fetchSnap, id]);

  useEffect(() => {
    if (snap && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, snap.customerCode, { width: 200, margin: 1, color: { dark: "#020617", light: "#ffffff" } })
        .catch((e) => console.error(e));
    }
  }, [snap]);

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
                <canvas ref={canvasRef} className="size-20" />
              </div>
            </div>
          </div>
        </article>

        <div className="grid grid-cols-2 gap-3">
          <Action icon={Wallet} label="Apple/Google Wallet" hint="Salvar no celular" />
          <Action icon={Smartphone} label="Instalar PWA" hint="Ícone na tela inicial" />
          <Action icon={Gift} label="Prêmios" hint="Trocar pontos" />
          <Action icon={Clock} label="Histórico" hint="Atividade recente" />
        </div>

        <section className="rounded-2xl bg-white/[0.03] border border-white/5 p-5">
          <div className="flex items-center gap-2 text-accent-neon text-[11px] uppercase tracking-widest font-semibold">
            <Sparkles className="size-3.5" /> Promoções e campanhas
          </div>
          <p className="text-sm text-slate-300 mt-2">
            As campanhas ativas do estabelecimento aparecerão aqui assim que você
            acumular sua primeira visita.
          </p>
        </section>

        <p className="text-center text-[11px] text-slate-500">
          Sem senha, sem cadastro complicado.{" "}
          <Link to="/pwa" className="text-accent-blue hover:underline">Abrir minha carteira</Link>.
        </p>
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

function Action({ icon: Icon, label, hint }: { icon: React.ComponentType<{ className?: string }>; label: string; hint: string }) {
  return (
    <button className="text-left rounded-2xl bg-white/[0.03] border border-white/10 p-4 hover:bg-white/[0.06] transition">
      <div className="size-9 rounded-xl bg-white/5 grid place-items-center mb-3">
        <Icon className="size-4 text-accent-orange" />
      </div>
      <div className="text-sm font-semibold text-white">{label}</div>
      <div className="text-[11px] text-slate-500 mt-0.5">{hint}</div>
    </button>
  );
}