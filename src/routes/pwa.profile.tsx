import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { Bell, MapPin, Smartphone, LogOut } from "lucide-react";

export const Route = createFileRoute("/pwa/profile")({
  head: () => ({ meta: [{ title: "Perfil — Loopin" }] }),
  component: PwaProfile,
});

function PwaProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="px-5 pt-10 space-y-6">
      <header className="flex items-center gap-4">
        <div className="size-16 rounded-full bg-gradient-brand grid place-items-center text-white text-xl font-bold">
          {(user?.name ?? "C").slice(0, 1)}
        </div>
        <div>
          <div className="text-lg font-bold text-white">{user?.name}</div>
          <div className="text-xs text-slate-500">{user?.email}</div>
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

      <button
        onClick={() => { logout(); navigate({ to: "/login" }); }}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-white/10 text-sm text-white hover:bg-white/5"
      >
        <LogOut className="size-4" /> Sair da conta
      </button>
    </div>
  );
}