import { Link, useRouterState } from "@tanstack/react-router";
import { Wallet, Gift, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/pwa", label: "Cartões", icon: Wallet, exact: true },
  { to: "/pwa/rewards", label: "Prêmios", icon: Gift },
  { to: "/pwa/history", label: "Histórico", icon: Clock },
  { to: "/pwa/profile", label: "Perfil", icon: User },
] as const;

export function PwaBottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-space-950/85 backdrop-blur-xl border-t border-white/5 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-md mx-auto grid grid-cols-4">
        {tabs.map((t) => {
          const exact = "exact" in t && t.exact;
          const active = exact ? pathname === t.to : pathname === t.to || pathname.startsWith(t.to + "/");
          const Icon = t.icon;
          return (
            <Link
              key={t.to}
              to={t.to}
              className={cn(
                "flex flex-col items-center justify-center py-3 gap-1 text-[10px] transition",
                active ? "text-white" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <Icon className={cn("size-5", active && "text-accent-orange")} strokeWidth={1.75} />
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}