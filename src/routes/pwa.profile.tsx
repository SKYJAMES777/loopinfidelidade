import { createFileRoute } from "@tanstack/react-router";
import { Bell, MapPin, Smartphone, QrCode } from "lucide-react";

export const Route = createFileRoute("/pwa/profile")({
  head: () => ({ meta: [{ title: "Preferências — Loopin" }] }),
  component: PwaProfile,
});

function PwaProfile() {
  return (
    <div className="px-5 pt-10 space-y-6">
      <header className="flex items-center gap-4">
        <div className="size-16 rounded-full bg-gradient-brand grid place-items-center text-white text-xl font-bold">
          C
        </div>
        <div>
          <div className="text-lg font-bold text-white">Seu perfil</div>
          <div className="text-xs text-slate-500">Suas preferências locais neste dispositivo</div>
        </div>
      </header>

      <div className="rounded-2xl bg-white/[0.03] border border-white/5 divide-y divide-white/5">
        {[
          { i: Bell, l: "Notificações push", v: "Ativas" },
          { i: MapPin, l: "Geolocalização", v: "Permitida" },
          { i: Smartphone, l: "App instalado", v: "PWA" },
        ].map((it) => {
          const Icon = it.i;
          return (
            <div key={it.l} className="p-4 flex items-center gap-3">
              <div className="size-9 rounded-lg bg-white/5 grid place-items-center">
                <Icon className="size-4 text-accent-blue" />
              </div>
              <div className="flex-1 text-sm text-white">{it.l}</div>
              <span className="text-[11px] text-accent-neon font-semibold">{it.v}</span>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-center">
        <div className="size-10 mx-auto rounded-xl bg-white/5 grid place-items-center mb-2">
          <QrCode className="size-4 text-accent-orange" />
        </div>
        <p className="text-xs text-slate-400">
          O Loopin é um app sem login. Você acessa cada cartão diretamente pelo QR Code do estabelecimento.
        </p>
      </div>
    </div>
  );
}