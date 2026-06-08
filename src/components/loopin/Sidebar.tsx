import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Wallet, QrCode, Megaphone, BellRing,
  MessageCircle, Bot, Sparkles, Tag, Gift, BarChart3, Settings, Palette, Smartphone,
  Menu, X, LogOut, Radar,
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

const nav = [
  { group: "Visão geral", items: [
    { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/app/clientes", label: "Clientes", icon: Users },
    { to: "/app/wallet", label: "Wallet Digital", icon: Wallet },
    { to: "/app/personalizar", label: "Personalizar Card", icon: Palette },
    { to: "/app/qr-codes", label: "QR Codes", icon: QrCode },
    { to: "/app/instalar", label: "Instalar App", icon: Smartphone },
  ]},
  { group: "Marketing", items: [
    { to: "/app/campanhas", label: "Campanhas", icon: Megaphone },
    { to: "/app/push", label: "Push Notifications", icon: BellRing },
    { to: "/app/geocerca", label: "Geocerca", icon: Radar },
    { to: "/app/whatsapp", label: "WhatsApp CRM", icon: MessageCircle },
    { to: "/app/chatbot", label: "Chatbot", icon: Bot },
  ]},
  { group: "Gestão", items: [
    { to: "/app/fidelidade", label: "Fidelidade", icon: Sparkles },
    { to: "/app/categorias", label: "Categorias", icon: Tag },
    { to: "/app/premios", label: "Prêmios", icon: Gift },
    { to: "/app/relatorios", label: "Relatórios", icon: BarChart3 },
    { to: "/app/configuracoes", label: "Configurações", icon: Settings },
  ]},
] as const;

function SidebarImpl() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // close mobile drawer on navigation
  const handleNavClick = () => setMobileOpen(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 z-40 flex items-center justify-between px-4 bg-space-950/85 backdrop-blur-xl border-b border-white/5">
        <Logo />
        <button
          onClick={() => setMobileOpen(true)}
          className="size-10 grid place-items-center rounded-lg bg-white/5 border border-white/10 text-slate-300"
          aria-label="Abrir menu"
        >
          <Menu className="size-5" />
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          aria-label="Fechar menu"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-64 border-r border-white/5 bg-space-950/95 lg:bg-space-950/60 backdrop-blur-xl z-50 flex flex-col transition-transform duration-200",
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
                Você será redirecionado para a página inicial do Loopin.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                Ficar aqui
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-accent-orange text-white hover:bg-accent-orange/90"
                onClick={() => navigate({ to: "/app/dashboard" })}
              >
                Ir para início
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden size-8 grid place-items-center rounded-md text-slate-400 hover:text-white"
          aria-label="Fechar"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-6 overflow-y-auto pb-4">
        {nav.map((group) => (
          <div key={group.group}>
            <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {group.group}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = "exact" in item && item.exact
                  ? pathname === item.to
                  : pathname === item.to || pathname.startsWith(item.to + "/");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={handleNavClick}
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
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="rounded-2xl bg-gradient-to-br from-space-900 to-space-800/50 border border-white/5 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Plano Pro</span>
            <span className="text-[11px] font-bold text-accent-orange">74%</span>
          </div>
          <div className="h-1.5 w-full bg-space-950 rounded-full overflow-hidden">
            <div className="h-full bg-accent-orange shadow-glow-orange" style={{ width: "74.2%" }} />
          </div>
          <p className="mt-2 text-[11px] text-slate-400">0 de 1000 cartões ativos</p>
        </div>
        {user && (
          <div className="mt-3 px-1 text-[11px] text-slate-400 truncate">
            {user.name} <span className="text-slate-600">· {user.email}</span>
          </div>
        )}
        <button
          onClick={async () => { await logout(); window.location.href = "https://loopinfidelidade.lovable.app/"; }}
          className="mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition"
        >
          <LogOut className="size-3.5" /> Sair
        </button>
      </div>
      </aside>
    </>
  );
}

export const Sidebar = memo(SidebarImpl);
