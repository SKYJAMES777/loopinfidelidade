import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Bot, MessageCircle, Plus } from "lucide-react";

const menu = [
  { n: 1, label: "Vendas", desc: "Direciona para link de pedido", color: "blue" },
  { n: 2, label: "Financeiro", desc: "Saldo de pontos acumulados", color: "orange" },
  { n: 3, label: "Promoções", desc: "Lista de campanhas ativas", color: "neon" },
  { n: 4, label: "Fidelidade", desc: "Como funciona o programa", color: "blue" },
  { n: 5, label: "Atendimento", desc: "Encaminha para humano", color: "orange" },
];

export const Route = createFileRoute("/app/chatbot")({
  head: () => ({ meta: [{ title: "Chatbot WhatsApp — Loopin" }] }),
  component: ChatbotPage,
});

function ChatbotPage() {
  return (
    <>
      <TopBar title="Chatbot WhatsApp" subtitle="Automação simples sem IA — menus, respostas e direcionamentos." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Fluxo automático"
          description="Configure mensagens de boas-vindas, ausência e o menu de atendimento por opções."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Plus className="size-4" /> Nova resposta
            </button>
          }
        />

        <div className="grid lg:grid-cols-[1fr_1fr] gap-8">
          <div className="space-y-4">
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <div className="size-9 rounded-lg bg-accent-blue/15 grid place-items-center">
                  <MessageCircle className="size-4 text-accent-blue" />
                </div>
                <h3 className="text-white font-semibold">Mensagem de boas-vindas</h3>
              </div>
              <textarea defaultValue="Olá 👋 Bem-vindo ao Meu Estabelecimento.&#10;&#10;Digite:&#10;1️⃣ Vendas&#10;2️⃣ Financeiro&#10;3️⃣ Promoções&#10;4️⃣ Fidelidade&#10;5️⃣ Atendimento" rows={8}
                className="w-full bg-white/[0.04] border border-white/10 rounded-2xl p-4 text-sm text-slate-200 outline-none focus:border-accent-blue/40 transition" />
            </div>

            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
              <h3 className="text-white font-semibold">Opções do menu</h3>
              {menu.map((m) => (
                <div key={m.n} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className={"size-8 rounded-lg grid place-items-center text-sm font-bold " + ({
                    blue: "bg-accent-blue/15 text-accent-blue",
                    orange: "bg-accent-orange/15 text-accent-orange",
                    neon: "bg-accent-neon/15 text-accent-neon",
                  }[m.color])}>{m.n}</div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{m.label}</div>
                    <div className="text-xs text-slate-400">{m.desc}</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-10 h-5 bg-white/10 rounded-full peer-checked:bg-accent-neon/60 transition relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:size-4 peer-checked:after:translate-x-5 after:transition" />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:sticky lg:top-28 self-start">
            <div className="mx-auto max-w-sm">
              <div className="rounded-[36px] bg-space-900 border border-white/10 p-3 shadow-2xl">
                <div className="rounded-[28px] bg-space-950 overflow-hidden">
                  <div className="p-4 border-b border-white/5 flex items-center gap-3">
                    <div className="size-10 rounded-full bg-gradient-brand grid place-items-center">
                      <Bot className="size-5 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Meu Estabelecimento</div>
                      <div className="text-[11px] text-accent-neon">online</div>
                    </div>
                  </div>
                  <div className="p-4 space-y-3 min-h-[380px]">
                    <div className="max-w-[85%] p-3 rounded-2xl rounded-tl-sm bg-white/5 text-sm text-slate-200 whitespace-pre-line">
                      {"Olá 👋 Bem-vindo ao Meu Estabelecimento.\n\nDigite:\n1️⃣ Vendas\n2️⃣ Financeiro\n3️⃣ Promoções\n4️⃣ Fidelidade\n5️⃣ Atendimento"}
                    </div>
                    <div className="max-w-[60%] ml-auto p-3 rounded-2xl rounded-tr-sm bg-accent-neon/15 border border-accent-neon/20 text-sm text-white">3</div>
                    <div className="max-w-[85%] p-3 rounded-2xl rounded-tl-sm bg-white/5 text-sm text-slate-200">
                      Aqui estão nossas promoções ativas ☕✨<br />
                      • Dobro de pontos no espresso<br />
                      • 10% off no combo da manhã<br />
                      • Sobremesa grátis a cada 5 visitas
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
