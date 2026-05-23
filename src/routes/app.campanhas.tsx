import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { EmptyState } from "@/components/loopin/EmptyState";
import { campaigns } from "@/lib/mock-data";
import { Plus, Megaphone, Users, TrendingUp, Calendar } from "lucide-react";

export const Route = createFileRoute("/app/campanhas")({
  head: () => ({ meta: [{ title: "Campanhas — Loopin" }] }),
  component: CampanhasPage,
});

function CampanhasPage() {
  return (
    <>
      <TopBar title="Campanhas" subtitle="Crie campanhas segmentadas por categoria, frequência e proximidade." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Campanhas inteligentes"
          description="Segmentação por categoria favorita, ticket médio, tempo sem comprar e geolocalização."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Plus className="size-4" /> Nova campanha
            </button>
          }
        />

        <div className="grid md:grid-cols-4 gap-4">
          {[
            { i: Megaphone, l: "Campanhas ativas", v: "0" },
            { i: Users, l: "Alcance total", v: "0" },
            { i: TrendingUp, l: "Conversão média", v: "0%" },
            { i: Calendar, l: "Agendadas", v: "0" },
          ].map((s) => {
            const Icon = s.i;
            return (
              <div key={s.l} className="p-5 rounded-2xl bg-white/[0.03] border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-lg bg-white/5 grid place-items-center">
                    <Icon className="size-4 text-accent-blue" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-slate-500">{s.l}</div>
                    <div className="text-xl font-bold text-white">{s.v}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {campaigns.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="Nenhuma campanha criada"
            description="Crie sua primeira campanha para reengajar clientes via Push, WhatsApp ou Wallet."
          />
        ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {campaigns.map((k) => (
            <div key={k.id} className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] uppercase tracking-widest font-bold text-accent-blue bg-accent-blue/10 px-2 py-1 rounded">{k.channel}</span>
                <span className={"text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full " + (
                  k.status === "Ativa" ? "bg-accent-neon/10 text-accent-neon"
                  : k.status === "Agendada" ? "bg-accent-blue/10 text-accent-blue"
                  : "bg-white/5 text-slate-400"
                )}>{k.status}</span>
              </div>
              <h4 className="text-lg font-semibold text-white">{k.title}</h4>
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-500">Envios</div>
                  <div className="text-white font-semibold">{k.reach.toLocaleString("pt-BR")}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-500">Conversão</div>
                  <div className="text-accent-neon font-semibold">{k.conversion}%</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-500">Canal</div>
                  <div className="text-white font-semibold">{k.type}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </>
  );
}
