import { createFileRoute } from "@tanstack/react-router";
import { customerCards } from "@/lib/pwa-mock";
import { QrCode, Plus, Sparkles, CreditCard } from "lucide-react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/pwa/")({
  head: () => ({ meta: [{ title: "Meus cartões — Loopin" }] }),
  component: PwaCards,
});

function PwaCards() {
  const { user } = useAuth();
  return (
    <div className="px-5 pt-10 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-accent-orange font-semibold">Olá, {user?.name?.split(" ")[0] ?? "cliente"}</p>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Minha carteira</h1>
        </div>
        <button className="size-10 rounded-full bg-white/5 border border-white/10 grid place-items-center text-white">
          <Plus className="size-4" />
        </button>
      </header>

      {customerCards.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="size-14 rounded-2xl bg-white/5 grid place-items-center mx-auto mb-4">
            <CreditCard className="size-6 text-accent-orange" />
          </div>
          <h2 className="text-white font-semibold">Você ainda não possui cartões fidelidade.</h2>
          <p className="text-sm text-slate-400 mt-2">
            Escaneie o QR Code de um estabelecimento Loopin para adicionar seu primeiro cartão.
          </p>
          <button className="inline-flex items-center gap-2 mt-6 px-5 py-3 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
            <QrCode className="size-4" /> Escanear QR Code
          </button>
        </div>
      ) : (
      <div className="space-y-4">
        {customerCards.map((c) => (
          <article key={c.id} className={`relative rounded-3xl p-5 bg-gradient-to-br ${c.gradient} text-white shadow-2xl overflow-hidden`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,255,255,0.25),transparent_55%)]" />
            <div className="relative flex items-start justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-widest opacity-80">Loopin · {c.tier}</div>
                <div className="text-lg font-bold mt-1 flex items-center gap-2">
                  <span className="text-xl">{c.emoji}</span> {c.brand}
                </div>
              </div>
              <button className="size-9 rounded-xl bg-white/15 backdrop-blur grid place-items-center">
                <QrCode className="size-4" />
              </button>
            </div>
            <div className="relative mt-5 grid grid-cols-3 gap-3">
              <Stat label="Pontos" value={c.points.toLocaleString("pt-BR")} />
              <Stat label="Cashback" value={`R$ ${c.cashback.toFixed(2)}`} />
              <Stat label="Visitas" value={String(c.visits)} />
            </div>
            {c.promo && (
              <div className="relative mt-4 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/15 backdrop-blur text-xs">
                <Sparkles className="size-3.5" /> {c.promo}
              </div>
            )}
          </article>
        ))}
      </div>
      )}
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