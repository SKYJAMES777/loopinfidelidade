import { Bell, Search, Plus } from "lucide-react";
import { AddPointsModal } from "./AddPointsModal";

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 sticky top-0 z-30 bg-space-950/70 backdrop-blur-xl">
      <div>
        <h1 className="text-xl font-semibold text-white tracking-tight">{title}</h1>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 px-3.5 py-2 bg-white/[0.04] border border-white/5 rounded-full text-sm w-72">
          <Search className="size-4 text-slate-500" />
          <input className="bg-transparent outline-none flex-1 placeholder:text-slate-500 text-slate-200" placeholder="Buscar clientes, campanhas..." />
        </div>
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-2 bg-accent-neon/10 border border-accent-neon/20 rounded-full">
          <div className="size-1.5 bg-accent-neon rounded-full animate-pulse" />
          <span className="text-[11px] font-semibold text-accent-neon uppercase tracking-wider">24 em loja</span>
        </div>
        <button className="relative size-10 grid place-items-center rounded-full bg-white/[0.04] border border-white/5 hover:bg-white/10 transition">
          <Bell className="size-4 text-slate-300" />
          <span className="absolute top-2 right-2 size-1.5 bg-accent-orange rounded-full" />
        </button>
        <AddPointsModal>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition active:scale-[0.98]">
            <Plus className="size-4" /> Adicionar Pontos
          </button>
        </AddPointsModal>
      </div>
    </header>
  );
}
