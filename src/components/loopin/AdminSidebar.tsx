import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Building2, Layers, Receipt, Settings, LogOut, ShieldCheck,
  Menu, X,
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
import { memo, useState } from "react";

const items = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/companies", label: "Estabelecimentos", icon: Building2 },
  { to: "/admin/plans", label: "Planos", icon: Layers },
  { to: "/admin/billing", label: "Cobranças", icon: Receipt },
  { to: "/admin/settings", label: "Configurações", icon: Settings },
] as const;

function AdminSidebarImpl() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 z-40 flex items-center justify-between px-4 bg-space-950/85 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-full bg-accent-orange/15 text-accent-orange border border-accent-orange/30">Admin</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="size-10 grid place-items-center rounded-lg bg-white/5 border border-white/10 text-slate-300"
          aria-label="Abrir menu"
        >
          <Menu className="size-5" />
        </button>
      </div>

      {mobileOpen && (
        <button
          aria-label="Fechar menu"
          onClick={closeMobile}
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-64 border-r border-white/5 bg-space-950/95 lg:bg-space-950/70 backdrop-blur-xl z-50 flex flex-col transition-transform duration-200",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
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
                Você será desconectado do painel.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                Ficar aqui
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-accent-orange text-white hover:bg-accent-orange/90"
                onClick={async () => {
                  await logout();
                  void navigate({ to: "/admin/login", replace: true });
                }}
              >
                Sair
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <div className="flex items-center gap-2">
          <span className="hidden lg:inline px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-full bg-accent-orange/15 text-accent-orange border border-accent-orange/30">
            Admin
          </span>
          <button
            onClick={closeMobile}
            className="lg:hidden size-8 grid place-items-center rounded-md text-slate-400 hover:text-white"
            aria-label="Fechar"
          >
            <X className="size-4" />
          </button>
        </div>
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
              onClick={closeMobile}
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
          onClick={async () => { await logout(); void navigate({ to: "/admin/login", replace: true }); }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition"
        >
          <LogOut className="size-3.5" /> Sair
        </button>
      </div>
      </aside>
    </>
  );
}

export const AdminSidebar = memo(AdminSidebarImpl);