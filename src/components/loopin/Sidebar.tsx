import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Wallet, QrCode, Megaphone, BellRing,
  MessageCircle, Bot, Sparkles, Tag, Gift, BarChart3, Settings, Palette, Smartphone,
} from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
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

export function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-white/5 bg-space-950/60 backdrop-blur-xl z-40 flex flex-col">
      <div className="p-6">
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
      </div>
    </aside>
  );
}
