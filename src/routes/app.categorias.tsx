import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { EmptyState } from "@/components/loopin/EmptyState";
import { categories } from "@/lib/mock-data";
import { Plus, Tag } from "lucide-react";

export const Route = createFileRoute("/app/categorias")({
  head: () => ({ meta: [{ title: "Categorias — Loopin" }] }),
  component: CategoriasPage,
});

function CategoriasPage() {
  return (
    <>
      <TopBar title="Categorias" subtitle="Personalize as categorias de consumo do seu estabelecimento." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Categorias de consumo"
          description="Clientes escolhem categorias favoritas durante o cadastro. Use-as para segmentar campanhas."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Plus className="size-4" /> Nova categoria
            </button>
          }
        />

        {categories.length === 0 ? (
          <EmptyState icon={Tag} title="Nenhuma categoria criada" description="Cadastre categorias de consumo para segmentar campanhas por preferência do cliente." />
        ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c.id} className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition">
              <div className="flex items-center justify-between mb-4">
                <div className="size-12 rounded-2xl grid place-items-center" style={{ background: c.color + "22" }}>
                  <Tag className="size-5" style={{ color: c.color }} />
                </div>
                <span className="text-xs text-slate-400">{c.customers} clientes</span>
              </div>
              <h3 className="text-lg font-semibold text-white">{c.name}</h3>
              <div className="mt-3 h-1.5 bg-space-950 rounded-full overflow-hidden">
                <div className="h-full" style={{ width: `${Math.min(100, c.customers / 4)}%`, background: c.color }} />
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </>
  );
}
