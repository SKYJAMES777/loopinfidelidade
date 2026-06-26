import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, CreditCard, RotateCw, XCircle, ArrowUpRight, Receipt, MessageCircle, QrCode, Gift } from "lucide-react";
import { toast } from "sonner";
import { TopBar } from "@/components/loopin/TopBar";
import {
  getMySubscription,
  listMyInvoices,
  cancelMySubscription,
  reactivateMySubscription,
  updatePaymentMethod,
  setWhatsappAddon,
  WHATSAPP_ADDON_CENTS,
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
  const updateMethod = useServerFn(updatePaymentMethod);
  const toggleAddon = useServerFn(setWhatsappAddon);

  const sub = useQuery({ queryKey: ["my-subscription"], queryFn: () => fetchSub() });
  const inv = useQuery({ queryKey: ["my-invoices"], queryFn: () => fetchInv() });

  const status = sub.data?.status ?? "canceled";
  const tone = STATUS_LABEL[status] ?? STATUS_LABEL.canceled;
  const pm = sub.data?.payment_method ?? null;
  const addon = sub.data?.whatsapp_addon ?? false;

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

  async function onChangeMethod(method: "card" | "pix_auto") {
    try {
      await updateMethod({ data: { payment_method: method } });
      toast.success("Forma de pagamento atualizada.");
      qc.invalidateQueries({ queryKey: ["my-subscription"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro.");
    }
  }
  async function onToggleAddon() {
    try {
      await toggleAddon({ data: { enabled: !addon } });
      toast.success(!addon ? "CRM WhatsApp contratado." : "CRM WhatsApp cancelado.");
      qc.invalidateQueries({ queryKey: ["my-subscription"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro.");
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
                <Field
                  label={status === "trial" ? "Fim do teste grátis" : "Próxima cobrança"}
                  value={formatDate(sub.data.trial_ends_at ?? sub.data.current_period_end)}
                />
                <Field
                  label="Forma de pagamento"
                  value={pm === "card" ? "Cartão de Crédito" : pm === "pix_auto" ? "PIX Automático" : "—"}
                />
                <Field label="Período atual" value={`${formatDate(sub.data.current_period_start)} → ${formatDate(sub.data.current_period_end)}`} />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/app/checkout"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition"
                >
                  <ArrowUpRight className="size-4" /> Mudar plano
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

            {/* Forma de pagamento */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
                <CreditCard className="size-4 text-slate-400" /> Forma de pagamento
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { id: "card" as const, label: "Cartão de Crédito", hint: "Recorrência automática", icon: CreditCard },
                  { id: "pix_auto" as const, label: "PIX Automático", hint: "Débito recorrente autorizado", icon: QrCode },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = pm === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => !active && onChangeMethod(opt.id)}
                      className={[
                        "p-4 rounded-2xl border text-left transition",
                        active ? "border-accent-orange/60 bg-accent-orange/10" : "border-white/10 bg-white/[0.02] hover:border-white/20",
                      ].join(" ")}
                    >
                      <Icon className="size-5 text-white" />
                      <div className="text-white font-semibold text-sm mt-3">{opt.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{opt.hint}</div>
                      {active && <div className="text-[10px] text-accent-orange uppercase font-bold mt-2">Atual</div>}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 mt-3">Não aceitamos boleto.</p>
            </section>

            {/* Add-on WhatsApp */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-3">
                  <div className="size-10 rounded-2xl bg-accent-neon/15 grid place-items-center">
                    <MessageCircle className="size-5 text-accent-neon" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-sm">Módulo CRM WhatsApp</h3>
                    <p className="text-[12px] text-slate-400 mt-1 max-w-md">
                      Campanhas, automações e atendimento via WhatsApp integrados ao CRM.
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      +R$ {(WHATSAPP_ADDON_CENTS / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}/mês
                    </p>
                  </div>
                </div>
                <button
                  onClick={onToggleAddon}
                  className={[
                    "px-4 py-2 rounded-full text-sm font-semibold transition",
                    addon
                      ? "bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                      : "bg-accent-neon text-space-950 hover:bg-accent-neon/90",
                  ].join(" ")}
                >
                  {addon ? "Cancelar módulo" : "Contratar módulo"}
                </button>
              </div>
            </section>

            {status === "trial" && (
              <section className="rounded-3xl border border-accent-blue/30 bg-accent-blue/10 p-5 flex items-start gap-3">
                <Gift className="size-5 text-accent-blue mt-0.5" />
                <div>
                  <p className="text-sm text-white font-semibold">Você está no período de teste grátis.</p>
                  <p className="text-[12px] text-slate-300 mt-0.5">
                    A primeira cobrança será em {formatDate(sub.data.trial_ends_at)} pela forma de pagamento selecionada.
                  </p>
                </div>
              </section>
            )}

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