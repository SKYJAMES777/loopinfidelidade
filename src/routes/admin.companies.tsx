import { createFileRoute } from "@tanstack/react-router";
import { Search, Building2 } from "lucide-react";
import { useState, useMemo } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listEstablishments, setEstablishmentEnabled } from "@/lib/establishments.functions";
import { Switch } from "@/components/ui/switch";
import { EmptyState } from "@/components/loopin/EmptyState";

export const Route = createFileRoute("/admin/companies")({
  head: () => ({ meta: [{ title: "Estabelecimentos — Loopin Admin" }] }),
  component: AdminCompanies,
});

function AdminCompanies() {
  const fetchList = useServerFn(listEstablishments);
  const toggleFn = useServerFn(setEstablishmentEnabled);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["admin", "establishments"],
    queryFn: () => fetchList(),
  });

  const toggle = useMutation({
    mutationFn: (vars: { id: string; enabled: boolean }) =>
      toggleFn({ data: vars }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "establishments"] }),
  });

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return items;
    return items.filter(
      (i) =>
        (i.name ?? "").toLowerCase().includes(s) ||
        (i.tenant ?? "").toLowerCase().includes(s) ||
        i.email.toLowerCase().includes(s),
    );
  }, [items, search]);

  return (
    <div className="p-4 sm:p-6 lg:p-10 space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Estabelecimentos</h1>
          <p className="text-sm text-slate-400 mt-1">
            {isLoading ? "Carregando..." : `${items.length} contas cadastradas no Loopin.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.04] border border-white/5 rounded-full text-sm w-72">
            <Search className="size-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none flex-1 placeholder:text-slate-500 text-slate-200"
              placeholder="Buscar lojista..."
            />
          </div>
        </div>
      </div>

      {!isLoading && items.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Nenhum estabelecimento cadastrado ainda."
          description="Assim que um lojista se cadastrar em /app/login, ele aparecerá aqui automaticamente."
        />
      ) : (
      <div className="rounded-3xl border border-white/5 bg-white/[0.03] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-slate-500">
            <tr>
              <th className="text-left p-4">Estabelecimento</th>
              <th className="text-left p-4">E-mail</th>
              <th className="text-left p-4">Tenant</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Criado</th>
              <th className="text-left p-4">Ativo</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-lg bg-gradient-brand grid place-items-center">
                      <Building2 className="size-4 text-white" />
                    </div>
                    <div>
                      <div className="text-white font-medium">{c.name ?? "—"}</div>
                      <div className="text-[11px] text-slate-500">{c.id.slice(0, 8)}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-300">{c.email || "—"}</td>
                <td className="p-4 text-slate-300">{c.tenant ?? "—"}</td>
                <td className="p-4">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    c.enabled
                      ? "bg-accent-neon/15 text-accent-neon"
                      : "bg-red-500/15 text-red-400"
                  }`}>{c.enabled ? "ativo" : "desabilitado"}</span>
                </td>
                <td className="p-4 text-slate-500 text-xs">
                  {new Date(c.created_at).toLocaleDateString("pt-BR")}
                </td>
                <td className="p-4">
                  <Switch
                    checked={c.enabled}
                    disabled={toggle.isPending}
                    onCheckedChange={(v) =>
                      toggle.mutate({ id: c.id, enabled: v })
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}