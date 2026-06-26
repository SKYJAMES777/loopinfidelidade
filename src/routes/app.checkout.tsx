import { createFileRoute, useNavigate, useSearch, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { z } from "zod";
import { ArrowLeft, ArrowRight, CreditCard, QrCode, Loader2, Check, MessageCircle, Gift } from "lucide-react";
import { toast } from "sonner";
import { TopBar } from "@/components/loopin/TopBar";
import { listPlans, subscribeToPlan, WHATSAPP_ADDON_CENTS, TRIAL_DAYS, type Plan } from "@/lib/billing.functions";

const searchSchema = z.object({ plan: z.string().min(1).max(40).optional() });

export const Route = createFileRoute("/app/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Loopin" }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: CheckoutPage,
});

type Method = "card" | "pix_auto";

function CheckoutPage() {
  const search = useSearch({ from: "/app/checkout" });
  const navigate = useNavigate();
  const fetchPlans = useServerFn(listPlans);
  const subscribe = useServerFn(subscribeToPlan);

  const { data: plans, isLoading } = useQuery({ queryKey: ["plans"], queryFn: () => fetchPlans() });
  const [planId, setPlanId] = useState<string | undefined>(search.plan);
  const [method, setMethod] = useState<Method>("card");
  const [whatsapp, setWhatsapp] = useState(false);
  const [busy, setBusy] = useState(false);

  const plan = useMemo<Plan | undefined>(
    () => (plans ?? []).find((p) => p.id === (planId ?? search.plan)),
    [plans, planId, search.plan],
  );

  async function handlePay() {
    if (!plan) return toast.error("Escolha um plano.");
    setBusy(true);
    try {
      const res = await subscribe({ data: { plan_id: plan.id, payment_method: method, whatsapp_addon: whatsapp } });
      toast.success(res.trial ? `Teste grátis de ${TRIAL_DAYS} dias ativado!` : "Assinatura ativada!");
      navigate({ to: "/app/dashboard" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no checkout.");
    } finally {
      setBusy(false);
    }
  }

  const totalCents = (plan?.price_cents ?? 0) + (whatsapp ? WHATSAPP_ADDON_CENTS : 0);

  return (
    <>
      <TopBar title="Checkout" subtitle="Confirme o plano e a forma de pagamento." />
      <div className="p-4 sm:p-6 lg:p-10 max-w-5xl">
        <Link to="/app/assinatura" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white mb-4">
          <ArrowLeft className="size-3" /> Voltar
        </Link>

        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr,360px] gap-6">
            <div className="space-y-6">
              <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <h2 className="text-white font-semibold text-sm mb-4">1. Plano</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {(plans ?? []).map((p) => {
                    const active = p.id === (planId ?? plan?.id);
                    return (
                      <button
                        key={p.id}
                        onClick={() => setPlanId(p.id)}
                        className={[
                          "text-left p-4 rounded-2xl border transition",
                          active
                            ? "border-accent-blue/60 bg-accent-blue/10"
                            : "border-white/10 bg-white/[0.02] hover:border-white/20",
                        ].join(" ")}
                      >
                        <div className="flex items-center justify-between">
                          <div className="text-white font-semibold text-sm">{p.name}</div>
                          {active && <Check className="size-4 text-accent-blue" />}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {p.card_limit.toLocaleString("pt-BR")} clientes
                        </div>
                        <div className="text-white font-bold mt-2">
                          R${(p.price_cents / 100).toLocaleString("pt-BR")}
                          <span className="text-xs text-slate-400 font-normal">/mês</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <h2 className="text-white font-semibold text-sm mb-4">2. Forma de pagamento</h2>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { id: "card", label: "Cartão de Crédito", icon: CreditCard, hint: "Recorrência automática" },
                      { id: "pix_auto", label: "PIX Automático", icon: QrCode, hint: "Débito recorrente autorizado" },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = method === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setMethod(m.id)}
                        className={[
                          "p-4 rounded-2xl border text-left transition",
                          active
                            ? "border-accent-orange/60 bg-accent-orange/10"
                            : "border-white/10 bg-white/[0.02] hover:border-white/20",
                        ].join(" ")}
                      >
                        <Icon className="size-5 text-white" />
                        <div className="text-white font-semibold text-sm mt-3">{m.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{m.hint}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 mt-4">
                  Não aceitamos boleto. Renovação 100% automática. Cancele quando quiser.
                </p>
              </section>

              <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <h2 className="text-white font-semibold text-sm mb-1">3. Módulo adicional</h2>
                <p className="text-[11px] text-slate-400 mb-4">Contrate agora ou ative depois no painel.</p>
                <button
                  onClick={() => setWhatsapp((v) => !v)}
                  className={[
                    "w-full p-4 rounded-2xl border text-left transition flex items-start gap-3",
                    whatsapp
                      ? "border-accent-neon/60 bg-accent-neon/10"
                      : "border-white/10 bg-white/[0.02] hover:border-white/20",
                  ].join(" ")}
                >
                  <MessageCircle className="size-5 text-white mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-white font-semibold text-sm">CRM WhatsApp</div>
                      <div className="text-white font-bold text-sm">
                        +R$ {(WHATSAPP_ADDON_CENTS / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}/mês
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Campanhas, automações e atendimento via WhatsApp integrados ao CRM.
                    </div>
                  </div>
                  {whatsapp && <Check className="size-4 text-accent-neon shrink-0 mt-1" />}
                </button>
              </section>
            </div>

            <aside className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 h-fit lg:sticky lg:top-6">
              <h3 className="text-white font-semibold text-sm">Resumo</h3>
              <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-accent-blue/10 border border-accent-blue/30">
                <Gift className="size-4 text-accent-blue" />
                <span className="text-[11px] text-accent-blue font-semibold">
                  {TRIAL_DAYS} dias grátis — primeira cobrança após o teste.
                </span>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <Row label="Plano" value={plan?.name ?? "—"} />
                <Row
                  label="Limite"
                  value={plan ? `${plan.card_limit.toLocaleString("pt-BR")} clientes` : "—"}
                />
                <Row label="CRM WhatsApp" value={whatsapp ? `+R$ ${(WHATSAPP_ADDON_CENTS/100).toFixed(2).replace(".", ",")}` : "Não"} />
                <Row label="Pagamento" value={method === "card" ? "Cartão" : "PIX Automático"} />
                <div className="h-px bg-white/10 my-4" />
                <Row
                  label="Total mensal"
                  value={plan ? `R$ ${(totalCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` : "—"}
                  bold
                />
              </div>
              <button
                onClick={handlePay}
                disabled={busy || !plan}
                className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-60"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <>Confirmar assinatura <ArrowRight className="size-4" /></>}
              </button>
              <p className="text-[10px] text-slate-500 mt-3 text-center">
                Renovação automática. Cancele a qualquer momento.
              </p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400">{label}</span>
      <span className={bold ? "text-white font-semibold" : "text-white"}>{value}</span>
    </div>
  );
}