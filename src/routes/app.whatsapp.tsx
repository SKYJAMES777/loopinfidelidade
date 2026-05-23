import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { MessageCircle, Send, Users, Plus, Check, CheckCheck } from "lucide-react";

export const Route = createFileRoute("/app/whatsapp")({
  head: () => ({ meta: [{ title: "WhatsApp CRM — Loopin" }] }),
  component: WhatsAppPage,
});

const conversations = [
  { id: "1", name: "Beatriz Costa", last: "Nossa, muito obrigada! Vou usar hoje mesmo. ❤️", time: "14:02", unread: 0, color: "orange" },
  { id: "2", name: "Carlos Henrique", last: "Posso usar 2 cupons na mesma compra?", time: "13:48", unread: 2, color: "neon" },
  { id: "3", name: "Daniela Reis", last: "Mensagem entregue", time: "12:30", unread: 0, color: "violet" },
  { id: "4", name: "Eduardo Lima", last: "Aceita Pix?", time: "11:55", unread: 1, color: "blue" },
];

function WhatsAppPage() {
  return (
    <>
      <TopBar title="WhatsApp CRM" subtitle="Cloud API + Evolution. Disparos individuais, em massa e por categoria." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Campanhas e atendimento"
          description="Envie mensagens individuais, em massa ou segmentadas por categoria, frequência e ticket médio."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Plus className="size-4" /> Nova campanha
            </button>
          }
        />

        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6 h-[600px]">
          {/* Conversas */}
          <div className="rounded-3xl bg-white/[0.03] border border-white/5 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-white/5 flex items-center gap-3">
              <div className="size-9 rounded-lg bg-accent-neon/15 grid place-items-center">
                <MessageCircle className="size-4 text-accent-neon" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">Conversas</h3>
                <p className="text-[11px] text-slate-500">4 ativas</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {conversations.map((c, i) => (
                <button key={c.id} className={"w-full p-4 flex items-center gap-3 hover:bg-white/[0.03] transition text-left " + (i === 0 ? "bg-white/[0.04]" : "")}>
                  <div className={"size-10 rounded-full grid place-items-center font-bold text-xs " + ({
                    blue: "bg-accent-blue/15 text-accent-blue",
                    orange: "bg-accent-orange/15 text-accent-orange",
                    neon: "bg-accent-neon/15 text-accent-neon",
                    violet: "bg-violet-500/15 text-violet-400",
                  }[c.color])}>{c.name.split(" ").map(n => n[0]).join("").slice(0, 2)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-white truncate">{c.name}</div>
                      <div className="text-[10px] text-slate-500">{c.time}</div>
                    </div>
                    <div className="text-xs text-slate-400 truncate">{c.last}</div>
                  </div>
                  {c.unread > 0 && <div className="size-5 rounded-full bg-accent-neon text-space-950 text-[10px] font-bold grid place-items-center">{c.unread}</div>}
                </button>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div className="rounded-3xl bg-white/[0.03] border border-white/5 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-white/5 flex items-center gap-3">
              <div className="size-10 rounded-full bg-accent-orange/15 text-accent-orange grid place-items-center font-bold text-xs">BC</div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-white">Beatriz Costa</div>
                <div className="text-[11px] text-accent-neon flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-accent-neon" /> online</div>
              </div>
              <button className="px-3 py-1.5 text-xs text-slate-300 border border-white/10 rounded-lg hover:bg-white/5 transition">Ver perfil</button>
            </div>

            <div className="flex-1 p-6 space-y-3 overflow-y-auto">
              <div className="max-w-[75%] p-3 rounded-2xl rounded-tl-sm bg-white/5">
                <p className="text-sm text-slate-200">Olá Beatriz! 👋 Você ganhou um cupom de 10% por não nos visitar há 15 dias. Resgate na sua Wallet!</p>
                <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">14:00 <CheckCheck className="size-3 text-accent-blue" /></p>
              </div>
              <div className="max-w-[75%] ml-auto p-3 rounded-2xl rounded-tr-sm bg-accent-blue/15 border border-accent-blue/20">
                <p className="text-sm text-white">Nossa, muito obrigada! Vou usar hoje mesmo. ❤️</p>
                <p className="text-[10px] text-slate-400 mt-2 text-right">14:02</p>
              </div>
              <div className="max-w-[75%] p-3 rounded-2xl rounded-tl-sm bg-white/5">
                <p className="text-sm text-slate-200">Te esperamos! ☕ Qualquer dúvida, é só chamar.</p>
                <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">14:03 <Check className="size-3" /></p>
              </div>
            </div>

            <div className="p-4 border-t border-white/5 flex items-center gap-2">
              <input placeholder="Escreva uma mensagem..." className="flex-1 px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-full text-sm text-white outline-none placeholder:text-slate-500" />
              <button className="size-10 rounded-full bg-accent-neon grid place-items-center hover:bg-accent-neon/90 transition">
                <Send className="size-4 text-space-950" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          {[
            { l: "Mensagens enviadas", v: "12.840" },
            { l: "Taxa de entrega", v: "98.4%" },
            { l: "Taxa de resposta", v: "32%" },
            { l: "Conversão", v: "14.2%" },
          ].map((s) => (
            <div key={s.l} className="p-5 rounded-2xl bg-white/[0.03] border border-white/5">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">{s.l}</div>
              <div className="text-xl font-bold text-white mt-1">{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
