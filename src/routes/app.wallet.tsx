import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { WalletCard, type WalletBrand } from "@/components/loopin/WalletCard";
import {
  Apple, Smartphone, Bell, MapPin, Sparkles, Building2, Layers,
  Network, Wallet as WalletIcon, ArrowRight, CheckCircle2, Palette,
} from "lucide-react";

export const Route = createFileRoute("/app/wallet")({
  head: () => ({ meta: [{ title: "Wallet Digital — Loopin" }] }),
  component: WalletPage,
});

type MerchantCard = WalletBrand & {
  id: string;
  merchant: string;
  category: string;
  campaigns: number;
};

const customerCards: MerchantCard[] = [
  {
    id: "w1", merchant: "Café Estelar", category: "Cafeteria", emoji: "☕",
    name: "Café Estelar Gold", holder: "Alex Marcondes",
    cashback: "R$ 84,50", points: "1.240 pts", tier: "Gold", campaigns: 3,
    gradient: "from-accent-orange via-amber-500/80 to-rose-500/70",
  },
  {
    id: "w2", merchant: "Sushi Nori", category: "Restaurante", emoji: "🍣",
    name: "Nori Club", holder: "Alex Marcondes",
    cashback: "R$ 142,80", points: "2.100 pts", tier: "VIP", campaigns: 2,
    gradient: "from-slate-900 via-rose-900/80 to-rose-600/70",
  },
  {
    id: "w3", merchant: "Vinhos Vértice", category: "Adega", emoji: "🍷",
    name: "Vértice Members", holder: "Alex Marcondes",
    cashback: "R$ 56,20", points: "980 pts", tier: "Silver", campaigns: 1,
    gradient: "from-purple-900 via-purple-700/80 to-fuchsia-500/70",
  },
  {
    id: "w4", merchant: "FitBox Studio", category: "Fitness", emoji: "💪",
    name: "FitBox Pass", holder: "Alex Marcondes",
    cashback: "R$ 38,40", points: "760 pts", tier: "Active", campaigns: 2,
    gradient: "from-accent-neon via-emerald-500/80 to-teal-500/70",
  },
];

function WalletPage() {
  const [activeId, setActiveId] = useState(customerCards[0].id);
  const active = customerCards.find((c) => c.id === activeId)!;

  return (
    <>
      <TopBar title="Wallet Digital" subtitle="Multiempresa — um cliente, vários cartões independentes." />
      <div className="p-6 md:p-10 space-y-10">
        <PageHeader
          title="Carteira do cliente"
          description="Cada estabelecimento possui cartão, QR Code, pontos, cashback e campanhas independentes — com identidade visual própria sincronizada com Apple Wallet e Google Wallet."
          action={
            <Link to="/app/personalizar"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Palette className="size-4" /> Personalizar cartão
            </Link>
          }
        />

        {/* Multi-card grid */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-accent-blue/10 grid place-items-center">
                <Layers className="size-4 text-accent-blue" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Cartões de Alex Marcondes</h3>
                <p className="text-xs text-slate-500">{customerCards.length} estabelecimentos · saldos e campanhas isoladas</p>
              </div>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-accent-neon font-bold">
              Multi-tenant ativo
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {customerCards.map((c) => (
              <button key={c.id} onClick={() => setActiveId(c.id)}
                className={"text-left rounded-[34px] p-1 transition " +
                  (c.id === activeId ? "bg-gradient-aurora" : "bg-transparent hover:bg-white/5")}>
                <WalletCard {...c} />
                <div className="px-3 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-white">{c.merchant}</p>
                    <p className="text-[10px] text-slate-500">{c.category} · {c.campaigns} campanhas</p>
                  </div>
                  {c.id === activeId && <CheckCircle2 className="size-4 text-accent-neon" />}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Active card detail + multi-tenant arch */}
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10">
          <div className="max-w-sm">
            <WalletCard {...active} />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition">
                <Apple className="size-4" /> Apple Wallet
              </button>
              <button className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm font-semibold text-white hover:bg-white/10 transition">
                <Smartphone className="size-4" /> Google Wallet
              </button>
            </div>
            <p className="text-[11px] text-slate-500 text-center mt-3">
              Cartão emitido por <span className="text-white font-medium">{active.merchant}</span> · QR Code único e isolado
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Building2 className="size-4 text-accent-orange" /> Independência por estabelecimento
              </h3>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                {[
                  "Cartão Wallet independente",
                  "QR Code único por marca",
                  "Pontos isolados",
                  "Cashback isolado",
                  "Campanhas próprias",
                  "Push notifications por marca",
                  "Identidade visual customizada",
                  "Níveis VIP independentes",
                ].map((t) => (
                  <div key={t} className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white/5 text-slate-300">
                    <div className="size-1.5 rounded-full bg-accent-neon" /> {t}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-white font-semibold mb-4">Sincronização automática</h3>
              <ul className="space-y-3 text-sm">
                {[
                  { icon: Sparkles, t: "Saldo de pontos e cashback em tempo real" },
                  { icon: Bell, t: "Push notifications vinculadas a cada estabelecimento" },
                  { icon: MapPin, t: "Geofencing independente por marca" },
                ].map((i) => {
                  const Icon = i.icon;
                  return (
                    <li key={i.t} className="flex items-start gap-3 text-slate-300">
                      <div className="size-8 rounded-lg bg-accent-blue/10 grid place-items-center shrink-0">
                        <Icon className="size-4 text-accent-blue" />
                      </div>
                      {i.t}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        {/* Future: Hub Loopin */}
        <section className="relative overflow-hidden rounded-[32px] border border-white/5 bg-gradient-to-br from-space-900 via-space-950 to-accent-blue/10 p-8 md:p-10">
          <div className="absolute -top-20 -right-20 size-80 rounded-full bg-accent-blue/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 size-80 rounded-full bg-accent-orange/15 blur-3xl" />

          <div className="relative grid lg:grid-cols-[1fr_1.1fr] gap-10 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                <Network className="size-3.5 text-accent-neon" />
                <span className="text-[10px] uppercase tracking-widest font-bold text-accent-neon">Em breve</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                Hub Loopin — <span className="text-gradient-brand">a carteira unificada</span>
              </h3>
              <p className="text-sm text-slate-400 max-w-md">
                A arquitetura multi-tenant já está pronta. Em breve, os clientes poderão acessar todos os
                cartões em um único app agregador, com mapa de estabelecimentos e descoberta de novos parceiros.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { icon: WalletIcon, t: "Carteira unificada" },
                  { icon: MapPin, t: "Mapa de estabelecimentos" },
                  { icon: Layers, t: "Centralização de cartões" },
                  { icon: Sparkles, t: "Descoberta de marcas" },
                ].map((i) => {
                  const Icon = i.icon;
                  return (
                    <div key={i.t} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/5">
                      <Icon className="size-4 text-accent-blue" />
                      <span className="text-xs text-slate-300">{i.t}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stacked cards preview */}
            <div className="relative h-[360px] hidden md:block">
              {customerCards.slice(0, 3).map((c, idx) => (
                <div key={c.id}
                  className="absolute inset-x-8 max-w-xs mx-auto"
                  style={{
                    top: `${idx * 56}px`,
                    transform: `rotate(${(idx - 1) * 4}deg) scale(${1 - idx * 0.04})`,
                    zIndex: 10 - idx,
                  }}>
                  <WalletCard {...c} />
                </div>
              ))}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-white text-space-950 text-xs font-bold shadow-2xl">
                Abrir Hub Loopin <ArrowRight className="size-3.5" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
