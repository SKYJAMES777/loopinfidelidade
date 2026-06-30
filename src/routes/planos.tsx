import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Check, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { listPlans, type Plan } from "@/lib/billing.functions";

export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: [
      { title: "Planos — Loopin" },
      { name: "description", content: "Escolha um plano Loopin e ative sua fidelização em minutos. PIX ou cartão de crédito." },
      { property: "og:title", content: "Planos Loopin" },
      { property: "og:description", content: "Do Starter ao Enterprise — assine em minutos e comece a fidelizar." },
    ],
  }),
  component: PlansPage,
});

const PERKS = [
  "CRM completo de clientes",
  "Cartão fidelidade no Wallet/PWA",
  "QR Code da loja + QR de cada cliente",
  "Pontos e recompensas configuráveis",
  "Envio de WhatsApp",
  "Suporte por e-mail",
];

const formatPrice = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

function PlansPage() {
  const fetchPlans = useServerFn(listPlans);
  const navigate = useNavigate();
  const { data: plans, isLoading } = useQuery({ queryKey: ["plans"], queryFn: () => fetchPlans() });

  const highlightId = "Pro";

  return (
    <div className="min-h-screen relative bg-space-950 text-white">
      <AmbientGlows />

      <header className="relative z-10 px-6 sm:px-10 py-6 flex items-center justify-between max-w-7xl mx-auto">
        <Link to="/"><Logo /></Link>
        <Link
          to="/app/login"
          className="text-sm text-slate-300 hover:text-white transition flex items-center gap-2"
        >
          Já tenho conta <ArrowRight className="size-4" />
        </Link>
      </header>

      <section className="relative z-10 max-w-3xl mx-auto px-6 text-center pt-10 pb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-orange/30 bg-accent-orange/10 text-[10px] uppercase tracking-widest text-accent-orange font-bold mb-5">
          <Sparkles className="size-3" /> Planos transparentes
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Escolha o plano ideal para o seu estabelecimento
        </h1>
        <p className="text-slate-400 mt-4 text-base sm:text-lg">
          Sem fidelidade. Sem taxas escondidas. Cancele quando quiser.
        </p>
      </section>

      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {(plans ?? []).map((p, i) => (
              <PlanCard
                key={p.id}
                plan={p}
                highlight={p.id === highlightId}
                delay={i * 0.05}
                onChoose={() =>
                  navigate({ to: "/app/login", search: { plan: p.id } as never })
                }
              />
            ))}
          </div>
        )}

        <p className="text-center text-xs text-slate-500 mt-10">
          Cartão de Crédito · PIX Automático · 7 dias grátis · Cancele quando quiser.
        </p>
      </section>

      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Loopin
      </footer>
    </div>
  );
}

function PlanCard({
  plan,
  highlight,
  delay,
  onChoose,
}: {
  plan: Plan;
  highlight: boolean;
  delay: number;
  onChoose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={[
        "relative rounded-3xl p-7 border bg-white/[0.03] backdrop-blur-sm flex flex-col",
        highlight
          ? "border-accent-blue/40 shadow-[0_0_60px_-15px_rgba(59,130,246,0.4)]"
          : "border-white/10",
      ].join(" ")}
    >
      {highlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full bg-accent-blue text-white">
          Mais escolhido
        </span>
      )}

      <h3 className="text-xl font-semibold">{plan.name}</h3>
      <p className="text-xs text-slate-400 mt-1">
        Até {plan.card_limit.toLocaleString("pt-BR")} clientes
      </p>

      <div className="mt-6 flex items-baseline gap-1">
        <span className="text-4xl font-bold">R${formatPrice(plan.price_cents)}</span>
        <span className="text-sm text-slate-400">/mês</span>
      </div>

      <ul className="mt-6 space-y-2.5 flex-1">
        {PERKS.map((p) => (
          <li key={p} className="flex items-start gap-2 text-sm text-slate-300">
            <Check className="size-4 text-accent-neon mt-0.5 shrink-0" />
            <span>{p}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={onChoose}
        className={[
          "mt-8 w-full py-3 rounded-full text-sm font-semibold transition flex items-center justify-center gap-2",
          highlight
            ? "bg-white text-space-950 hover:bg-slate-200"
            : "bg-white/5 border border-white/10 text-white hover:bg-white/10",
        ].join(" ")}
      >
        Assinar {plan.name} <ArrowRight className="size-4" />
      </button>
    </motion.div>
  );
}