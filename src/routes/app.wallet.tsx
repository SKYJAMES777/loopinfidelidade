import { createFileRoute, Link } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { WalletCard } from "@/components/loopin/WalletCard";
import { useAuth } from "@/lib/auth";
import {
  Apple, Smartphone, Bell, MapPin, Sparkles, Building2,
  Palette, Users, Wallet as WalletIcon, TrendingUp, ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/app/wallet")({
  head: () => ({ meta: [{ title: "Wallet Digital — Loopin" }] }),
  component: WalletPage,
});

function WalletPage() {
  const { user } = useAuth();
  const tenantName = user?.tenant ?? "Meu Estabelecimento";

  // Single-tenant card: each establishment only sees its own wallet template.
  const myCard = {
    name: `${tenantName} Card`,
    holder: "Modelo de cliente",
    cashback: "R$ 0,00",
    points: "0 pts",
    tier: "Padrão",
    emoji: "🍕",
    gradient: "from-accent-orange via-amber-500/80 to-rose-500/70",
  };

  const stats = [
    { icon: Users, label: "Clientes ativos", value: "1.284" },
    { icon: WalletIcon, label: "Cashback emitido", value: "R$ 8.420" },
    { icon: TrendingUp, label: "Pontos em circulação", value: "126.4k" },
  ];

  return (
    <>
      <TopBar title="Wallet Digital" subtitle={`Cartão fidelidade de ${tenantName}.`} />
      <div className="p-6 md:p-10 space-y-10">
        <PageHeader
          title="Meu cartão fidelidade"
          description="Visualize e personalize o cartão emitido pelo seu estabelecimento. Apenas os dados, clientes e campanhas da sua marca são exibidos aqui — isolamento multi-tenant garantido."
          action={
            <Link to="/app/personalizar"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Palette className="size-4" /> Personalizar cartão
            </Link>
          }
        />

        {/* Single tenant card preview */}
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10">
          <div className="max-w-sm">
            <WalletCard {...myCard} />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition">
                <Apple className="size-4" /> Apple Wallet
              </button>
              <button className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm font-semibold text-white hover:bg-white/10 transition">
                <Smartphone className="size-4" /> Google Wallet
              </button>
            </div>
            <p className="text-[11px] text-slate-500 text-center mt-3">
              Cartão emitido por <span className="text-white font-medium">{tenantName}</span> · QR Code único e isolado
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Building2 className="size-4 text-accent-orange" /> Métricas do seu cartão
              </h3>
              <div className="grid sm:grid-cols-3 gap-3">
                {stats.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className="p-4 rounded-2xl bg-white/5 border border-white/5">
                      <Icon className="size-4 text-accent-blue mb-2" />
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">{s.label}</p>
                      <p className="text-lg font-bold text-white mt-1">{s.value}</p>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 mt-4 flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-accent-neon" />
                Dados isolados por <code className="text-accent-neon">tenant_id</code> — nenhuma informação de outras empresas é exibida.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-white font-semibold mb-4">Sincronização automática</h3>
              <ul className="space-y-3 text-sm">
                {[
                  { icon: Sparkles, t: "Saldo de pontos e cashback em tempo real" },
                  { icon: Bell, t: "Push notifications enviadas apenas para seus clientes" },
                  { icon: MapPin, t: "Geofencing exclusivo da sua marca" },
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
      </div>
    </>
  );
}
