import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Download, BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/loopin/EmptyState";

export const Route = createFileRoute("/app/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — Loopin" }] }),
  component: RelatoriosPage,
});

function RelatoriosPage() {
  return (
    <>
      <TopBar title="Relatórios" subtitle="Exporte relatórios e veja a evolução do seu programa." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-8">
        <PageHeader
          title="Análises detalhadas"
          description="Vendas, ticket médio, retenção, categorias e cashback ao longo do tempo."
          action={
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <Download className="size-4" /> Exportar CSV
            </button>
          }
        />

        <EmptyState
          icon={BarChart3}
          title="Ainda não há dados suficientes"
          description="Os relatórios aparecerão aqui assim que houver movimentação de clientes, vendas e campanhas."
        />
      </div>
    </>
  );
}
