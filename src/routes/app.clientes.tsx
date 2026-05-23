import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Trash2, MoreHorizontal, Filter, UserPlus } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { EmptyState } from "@/components/loopin/EmptyState";
import { customers } from "@/lib/mock-data";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/app/clientes")({
  head: () => ({ meta: [{ title: "Clientes — Loopin" }] }),
  component: ClientesPage,
});

function ClientesPage() {
  const [q, setQ] = useState("");
  const [list, setList] = useState(customers);
  const filtered = list.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.email.toLowerCase().includes(q.toLowerCase()));

  const remove = (id: string) => {
    setList((l) => l.filter((c) => c.id !== id));
    toast.success("Cliente excluído", { description: "Wallet invalidada e campanhas interrompidas." });
  };

  return (
    <>
      <TopBar title="Clientes" subtitle="Gerencie sua base de clientes e wallets ativas." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Base de clientes"
          description={`${list.length} de 1.000 cartões ativos no seu plano.`}
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <UserPlus className="size-4" /> Novo cliente
            </button>
          }
        />

        <div className="rounded-3xl bg-white/[0.03] border border-white/5 p-5">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-slate-400">Utilização do plano</div>
            <div className="text-xs text-white font-semibold">{list.length} / 1.000</div>
          </div>
          <div className="h-2 bg-space-950 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-accent-blue via-accent-orange to-accent-neon transition-all" style={{ width: `${Math.min(100, (list.length / 1000) * 100)}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white/[0.04] border border-white/10 rounded-full flex-1 max-w-md">
            <Search className="size-4 text-slate-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome ou e-mail" className="bg-transparent outline-none flex-1 text-sm text-white placeholder:text-slate-500" />
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/10 rounded-full text-sm text-slate-300 hover:bg-white/5 transition">
            <Filter className="size-4" /> Filtros
          </button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="Nenhum cliente cadastrado"
            description="Cadastre seu primeiro cliente para começar a emitir cartões e ativar campanhas."
          />
        ) : (
        <div className="rounded-[28px] bg-white/[0.03] border border-white/5 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-[10px] uppercase tracking-widest text-slate-500">
                <th className="px-7 py-4 font-semibold">Cliente</th>
                <th className="px-7 py-4 font-semibold">Categoria</th>
                <th className="px-7 py-4 font-semibold text-right">Visitas</th>
                <th className="px-7 py-4 font-semibold text-right">Gasto total</th>
                <th className="px-7 py-4 font-semibold text-right">Pontos</th>
                <th className="px-7 py-4 font-semibold text-right">Cashback</th>
                <th className="px-7 py-4 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02] transition">
                  <td className="px-7 py-4">
                    <div className="flex items-center gap-3">
                      <div className={"size-9 rounded-full grid place-items-center font-bold text-xs " + ({
                        blue: "bg-accent-blue/15 text-accent-blue",
                        orange: "bg-accent-orange/15 text-accent-orange",
                        neon: "bg-accent-neon/15 text-accent-neon",
                        violet: "bg-violet-500/15 text-violet-400",
                      }[c.color])}>{c.initials}</div>
                      <div>
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-7 py-4">
                    <span className="px-2.5 py-1 rounded-full bg-white/5 text-xs text-slate-300">{c.category}</span>
                  </td>
                  <td className="px-7 py-4 text-right text-slate-300">{c.visits}</td>
                  <td className="px-7 py-4 text-right text-slate-300">R$ {c.totalSpent.toLocaleString("pt-BR")}</td>
                  <td className="px-7 py-4 text-right text-white font-semibold">{c.points.toLocaleString("pt-BR")}</td>
                  <td className="px-7 py-4 text-right text-accent-neon font-semibold">R$ {c.cashback.toFixed(2)}</td>
                  <td className="px-7 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="size-8 grid place-items-center rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition">
                        <MoreHorizontal className="size-4" />
                      </button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="size-8 grid place-items-center rounded-lg hover:bg-destructive/15 text-slate-400 hover:text-destructive transition">
                            <Trash2 className="size-4" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-space-900 border-white/10 text-slate-200">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-white">Excluir cliente?</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-400">
                              Esta ação irá remover {c.name} da base, invalidar o QR Code, interromper campanhas e push notifications, e liberar 1 espaço no seu plano.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-white/5 border-white/10 text-slate-300 hover:bg-white/10">Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => remove(c.id)} className="bg-destructive text-white hover:bg-destructive/90">Excluir cliente</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </>
  );
}
