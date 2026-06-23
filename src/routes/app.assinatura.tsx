import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, CreditCard, RotateCw, XCircle, ArrowUpRight, Receipt } from "lucide-react";
import { toast } from "sonner";
import { TopBar } from "@/components/loopin/TopBar";
import {
  getMySubscription,
  listMyInvoices,
  cancelMySubscription,
  reactivateMySubscription,
} from "@/lib/billing.functions";

export const Route = createFileRoute("/app/assinatura")({
  head: () => ({ meta: [{ title: "Assinatura — Loopin" }] }),
  component: SubscriptionPage,
});

const STATUS_LABEL: Record<string, { label: string; tone: string }> = {
  active: { label: "Ativa", tone: "bg-accent-neon/15 text-accent-neon" },
  trial: { label: "Em teste", tone: "bg-accent-blue/15 text-accent-blue" },
  past_due: { label: "Em atraso", tone: "bg-accent-orange/15 text-accent-orange" },
  canceled: { label: "Cancelada", tone: "bg-red-500/15 text-red-400" },
};

function formatBRL(cents: number) {
  return `R$ ${(cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;
}
function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR");
}

function SubscriptionPage() {
  const qc = useQueryClient();
  const fetchSub = useServerFn(getMySubscription);
  const fetchInv = useServerFn(listMyInvoices);
  const cancel = useServerFn(cancelMySubscription);
  const reactivate = useServerFn(reactivateMySubscription);

  const sub = useQuery({ queryKey: ["my-subscription"], queryFn: () => fetchSub() });
  const inv = useQuery({ queryKey: ["my-invoices"], queryFn: () => fetchInv() });

  const status = sub.data?.status ?? "canceled";
  const tone = STATUS_LABEL[status] ?? STATUS_LABEL.canceled;

  async function onCancel() {
    if (!confirm("Tem certeza que deseja cancelar sua assinatura?")) return;
    try {
      await cancel();
      toast.success("Assinatura cancelada.");
      qc.invalidateQueries({ queryKey: ["my-subscription"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao cancelar.");
    }
  }
  async function onReactivate() {
    try {
      await reactivate();
      toast.success("Assinatura reativada.");
      qc.invalidateQueries({ queryKey: ["my-subscription"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao reativar.");
    }
  }

  return (
    <>
      <TopBar title="Assinatura" subtitle="Plano, status e histórico financeiro." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-6 max-w-5xl">
        {sub.isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : !sub.data ? (
          <EmptyState />
        ) : (
          <>
            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Plano atual</p>
                  <h2 className="text-2xl font-bold text-white mt-1">
                    {sub.data.plan?.name ?? sub.data.plan_id}
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Até {sub.data.plan?.card_limit.toLocaleString("pt-BR") ?? "—"} clientes ·{" "}
                    {sub.data.plan ? formatBRL(sub.data.plan.price_cents) : "—"}/mês
                  </p>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${tone.tone}`}>
                  {tone.label}
                </span>
              </div>

              <div className="mt-6 grid sm:grid-cols-3 gap-4 text-sm">
                <Field label="Próxima cobrança" value={formatDate(sub.data.current_period_end)} />
                <Field label="Forma de pagamento" value={(sub.data.payment_method ?? "—").toUpperCase()} />
                <Field label="Período atual" value={`${formatDate(sub.data.current_period_start)} → ${formatDate(sub.data.current_period_end)}`} />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/app/checkout"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition"
                >
                  <ArrowUpRight className="size-4" /> Mudar plano
                </Link>
                <Link
                  to="/app/checkout"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white text-sm font-semibold hover:bg-white/10 transition"
                >
                  <CreditCard className="size-4" /> Alterar pagamento
                </Link>
                {status === "canceled" ? (
                  <button
                    onClick={onReactivate}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-neon/15 border border-accent-neon/30 text-accent-neon text-sm font-semibold hover:bg-accent-neon/25 transition"
                  >
                    <RotateCw className="size-4" /> Reativar
                  </button>
                ) : (
                  <button
                    onClick={onCancel}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-red-400 text-sm font-semibold hover:bg-red-500/10 transition"
                  >
                    <XCircle className="size-4" /> Cancelar
                  </button>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Receipt className="size-4 text-slate-400" />
                <h3 className="text-white font-semibold text-sm">Histórico financeiro</h3>
              </div>
              {inv.isLoading ? (
                <div className="py-10 text-center text-slate-500 text-sm">
                  <Loader2 className="size-4 animate-spin inline" />
                </div>
              ) : !inv.data || inv.data.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">Nenhuma fatura ainda.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-[10px] uppercase tracking-widest text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Data</th>
                        <th className="py-2 pr-4">Plano</th>
                        <th className="py-2 pr-4">Método</th>
                        <th className="py-2 pr-4">Valor</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {inv.data.map((i) => (
                        <tr key={i.id} className="text-slate-200">
                          <td className="py-3 pr-4">{formatDate(i.paid_at ?? i.created_at)}</td>
                          <td className="py-3 pr-4">{i.plan_id ?? "—"}</td>
                          <td className="py-3 pr-4 uppercase">{i.payment_method}</td>
                          <td className="py-3 pr-4">{formatBRL(i.amount_cents)}</td>
                          <td className="py-3">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                i.status === "paid"
                                  ? "bg-accent-neon/15 text-accent-neon"
                                  : i.status === "pending"
                                  ? "bg-accent-orange/15 text-accent-orange"
                                  : "bg-red-500/15 text-red-400"
                              }`}
                            >
                              {i.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.02] border border-white/5 p-4">
      <div className="text-[10px] uppercase tracking-widest text-slate-500">{label}</div>
      <div className="text-white text-sm font-semibold mt-1">{value}</div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-14 text-center">
      <h2 className="text-white font-semibold text-lg">Você ainda não tem uma assinatura ativa.</h2>
      <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
        Escolha um plano para ativar o programa de fidelidade do seu estabelecimento.
      </p>
      <Link
        to="/app/checkout"
        className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition"
      >
        Ver planos
      </Link>
    </div>
  );
}