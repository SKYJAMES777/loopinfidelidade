import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Building2, CreditCard, Bell, Lock } from "lucide-react";

export const Route = createFileRoute("/app/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — Loopin" }] }),
  component: ConfigPage,
});

function ConfigPage() {
  return (
    <>
      <TopBar title="Configurações" subtitle="Dados do estabelecimento, plano e integrações." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8 max-w-4xl">
        <PageHeader title="Geral" description="Atualize informações do estabelecimento e preferências." />

        <div className="space-y-4">
          {[
            { i: Building2, l: "Estabelecimento", desc: "Nome, logo, endereço e horários." },
            { i: CreditCard, l: "Plano e cobrança", desc: "Configure seu plano e meio de pagamento." },
            { i: Bell, l: "Notificações", desc: "E-mail, push e WhatsApp internos da equipe." },
            { i: Lock, l: "Segurança", desc: "Senha, autenticação em duas etapas e dispositivos." },
          ].map((s) => {
            const Icon = s.i;
            return (
              <button key={s.l} className="w-full p-5 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition text-left flex items-center gap-4">
                <div className="size-11 rounded-xl bg-white/5 grid place-items-center">
                  <Icon className="size-5 text-accent-blue" />
                </div>
                <div className="flex-1">
                  <div className="text-white font-semibold">{s.l}</div>
                  <div className="text-sm text-slate-400">{s.desc}</div>
                </div>
                <span className="text-slate-500">→</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
