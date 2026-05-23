import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, KeyRound, Globe, Mail } from "lucide-react";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "Configurações — Loopin Admin" }] }),
  component: AdminSettings,
});

function AdminSettings() {
  const items = [
    { i: ShieldCheck, l: "Segurança da plataforma", d: "Política de senhas, 2FA, IPs permitidos." },
    { i: KeyRound, l: "API & Webhooks", d: "Chaves de integração globais e endpoints." },
    { i: Globe, l: "Domínios", d: "Configurar domínios brancos para lojistas (white-label)." },
    { i: Mail, l: "E-mails transacionais", d: "Remetente padrão, templates e SMTP." },
  ];
  return (
    <div className="p-4 sm:p-6 lg:p-10 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Configurações globais</h1>
        <p className="text-sm text-slate-400 mt-1">Configurações da plataforma Loopin.</p>
      </div>
      <div className="space-y-3">
        {items.map((s) => {
          const Icon = s.i;
          return (
            <button key={s.l} className="w-full p-5 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition text-left flex items-center gap-4">
              <div className="size-11 rounded-xl bg-white/5 grid place-items-center">
                <Icon className="size-5 text-accent-blue" />
              </div>
              <div className="flex-1">
                <div className="text-white font-semibold">{s.l}</div>
                <div className="text-sm text-slate-400">{s.d}</div>
              </div>
              <span className="text-slate-500">→</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}