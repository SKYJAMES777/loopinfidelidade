import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { WalletCard } from "@/components/loopin/WalletCard";
import { Apple, Smartphone, Bell, MapPin, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/wallet")({
  head: () => ({ meta: [{ title: "Wallet Digital — Loopin" }] }),
  component: WalletPage,
});

function WalletPage() {
  return (
    <>
      <TopBar title="Wallet Digital" subtitle="Personalize o cartão que vive no celular do seu cliente." />
      <div className="p-10 space-y-10">
        <PageHeader title="Cartão da sua marca" description="Atualizações de saldo, promoções e push notifications sincronizam automaticamente com Apple Wallet e Google Wallet." />

        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10">
          <div className="max-w-sm">
            <WalletCard />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition">
                <Apple className="size-4" /> Apple Wallet
              </button>
              <button className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm font-semibold text-white hover:bg-white/10 transition">
                <Smartphone className="size-4" /> Google Wallet
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-white font-semibold mb-4">Sincronização automática</h3>
              <ul className="space-y-3 text-sm">
                {[
                  { icon: Sparkles, t: "Saldo de pontos e cashback em tempo real" },
                  { icon: Bell, t: "Push notifications vinculadas ao seu estabelecimento" },
                  { icon: MapPin, t: "Permissões de localização para campanhas por proximidade" },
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

            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-white font-semibold mb-4">Conteúdo do cartão</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {["Logo da empresa", "Nome do cliente", "QR Code único", "Saldo cashback", "Pontos", "Nível VIP", "Promoções ativas", "Link página completa"].map((t) => (
                  <div key={t} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 text-slate-300">
                    <div className="size-1.5 rounded-full bg-accent-neon" /> {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
