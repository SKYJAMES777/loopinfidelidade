import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Building2, Layers, Receipt, Settings, LogOut, ShieldCheck,
} from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from "react";

const items = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/companies", label: "Estabelecimentos", icon: Building2 },
  { to: "/admin/plans", label: "Planos", icon: Layers },
  { to: "/admin/billing", label: "Cobranças", icon: Receipt },
  { to: "/admin/settings", label: "Configurações", icon: Settings },
] as const;

export function AdminSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-white/5 bg-space-950/70 backdrop-blur-xl z-40 flex flex-col">
      <div className="p-6 flex items-center justify-between">
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <button className="outline-none">
              <Logo />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-white/10 bg-space-950 text-white">
            <AlertDialogHeader>
              <AlertDialogTitle>Deseja sair?</AlertDialogTitle>
              <AlertDialogDescription className="text-slate-400">
                Você será redirecionado para a página inicial do Loopin Admin.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                Ficar aqui
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-accent-orange text-white hover:bg-accent-orange/90"
                onClick={() => navigate({ to: "/admin/dashboard" })}
              >
                Ir para início
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-full bg-accent-orange/15 text-accent-orange border border-accent-orange/30">
          Admin
        </span>
      </div>

      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {items.map((item) => {
          const exact = "exact" in item && item.exact;
          const active = exact ? pathname === item.to : pathname === item.to || pathname.startsWith(item.to + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                active
                  ? "bg-white/5 text-white border border-white/10"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.03] border border-transparent"
              )}
            >
              <Icon className="size-4" strokeWidth={1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-3">
        <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-3 flex items-center gap-3">
          <div className="size-9 rounded-full bg-gradient-brand grid place-items-center">
            <ShieldCheck className="size-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user?.name ?? "Admin"}</div>
            <div className="text-[10px] text-slate-500 truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate({ to: "/admin/login" }); }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition"
        >
          <LogOut className="size-3.5" /> Sair
        </button>
      </div>
    </aside>
  );
}