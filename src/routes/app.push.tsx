import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { BellRing, MapPin, Plus } from "lucide-react";

export const Route = createFileRoute("/app/push")({
  head: () => ({ meta: [{ title: "Push Notifications — Loopin" }] }),
  component: PushPage,
});

const radii = [50, 100, 300, 1000];

function PushPage() {
  return (
    <>
      <TopBar title="Push Notifications" subtitle="Geolocalização + Firebase + Apple Push." />
      <div className="p-10 space-y-8">
        <PageHeader
          title="Campanhas push por proximidade"
          description="Envie automaticamente quando o cliente estiver no raio do seu estabelecimento."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Plus className="size-4" /> Nova push
            </button>
          }
        />

        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8">
          <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
            <h3 className="text-white font-semibold mb-5">Raio de geolocalização</h3>
            <div className="relative aspect-square max-w-md mx-auto">
              <div className="absolute inset-0 rounded-full border border-white/10" />
              <div className="absolute inset-8 rounded-full border border-accent-blue/20" />
              <div className="absolute inset-20 rounded-full border border-accent-orange/30" />
              <div className="absolute inset-32 rounded-full border border-accent-neon/40" />
              <div className="absolute inset-0 grid place-items-center">
                <div className="size-12 rounded-full bg-gradient-brand grid place-items-center shadow-glow-orange">
                  <MapPin className="size-5 text-white" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-6">
              {radii.map((r, i) => (
                <button key={r} className={"py-2.5 rounded-xl text-sm font-medium transition " + (i === 2 ? "bg-white text-space-950" : "bg-white/5 text-slate-300 hover:bg-white/10")}>
                  {r >= 1000 ? "1km" : `${r}m`}
                </button>
              ))}
            </div>
          </div>

          <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
            <h3 className="text-white font-semibold">Preview da push</h3>
            <div className="p-5 rounded-2xl glass">
              <div className="flex items-center gap-3 mb-3">
                <div className="size-10 rounded-xl bg-gradient-brand grid place-items-center">
                  <BellRing className="size-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-white">Café Estelar</div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-widest">agora</div>
                </div>
              </div>
              <p className="text-sm text-white font-medium">☕ Saudade do nosso espresso?</p>
              <p className="text-xs text-slate-400 mt-1">Você está a 250m da loja. Mostre essa notificação e ganhe 10% off.</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-sm text-slate-300">Programação</span>
                <span className="text-sm text-white font-medium">Seg-Sex, 7h–19h</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-sm text-slate-300">Público</span>
                <span className="text-sm text-white font-medium">Categoria: Café</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-accent-neon/10 border border-accent-neon/20">
                <span className="text-sm text-accent-neon font-semibold">Ativa</span>
                <span className="text-sm text-accent-neon font-bold">8.4% conversão</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
