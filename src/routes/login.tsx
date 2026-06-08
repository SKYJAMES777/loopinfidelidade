import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ShieldCheck, Store, ArrowRight, QrCode } from "lucide-react";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Entrar — Loopin" }] }),
  component: LoginChooser,
});

function LoginChooser() {
  return (
    <div className="min-h-screen relative grid place-items-center px-6 py-16">
      <AmbientGlows />
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative w-full max-w-lg"
      >
        <a href="https://loopinfidelidade.lovable.app/" className="inline-block mb-10"><Logo /></a>
        <h1 className="text-3xl font-bold text-white tracking-tight">Como você quer acessar o Loopin?</h1>
        <p className="text-sm text-slate-400 mt-2">O Loopin possui dois acessos administrativos. Clientes finais não precisam de login.</p>

        <div className="mt-8 space-y-3">
          <Link
            to="/app/login"
            className="group flex items-center gap-4 p-5 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-accent-blue/40 transition"
          >
            <div className="size-11 rounded-xl bg-accent-blue/15 grid place-items-center">
              <Store className="size-5 text-accent-blue" />
            </div>
            <div className="flex-1">
              <div className="text-white font-semibold">Sou Estabelecimento</div>
              <div className="text-xs text-slate-400 mt-0.5">CRM, campanhas, Wallet, QR Codes, cashback</div>
            </div>
            <ArrowRight className="size-4 text-slate-500 group-hover:text-white transition" />
          </Link>

          <Link
            to="/admin/login"
            className="group flex items-center gap-4 p-5 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-accent-orange/40 transition"
          >
            <div className="size-11 rounded-xl bg-accent-orange/15 grid place-items-center">
              <ShieldCheck className="size-5 text-accent-orange" />
            </div>
            <div className="flex-1">
              <div className="text-white font-semibold">Super Admin Loopin</div>
              <div className="text-xs text-slate-400 mt-0.5">Estabelecimentos, planos, cobranças, métricas globais</div>
            </div>
            <ArrowRight className="size-4 text-slate-500 group-hover:text-white transition" />
          </Link>

          <div className="flex items-center gap-4 p-5 rounded-2xl border border-dashed border-white/10 bg-white/[0.01]">
            <div className="size-11 rounded-xl bg-white/5 grid place-items-center">
              <QrCode className="size-5 text-accent-neon" />
            </div>
            <div className="flex-1">
              <div className="text-white font-semibold">Sou cliente final</div>
              <div className="text-xs text-slate-400 mt-0.5">
                Sem login. Escaneie o QR Code do estabelecimento para acessar seu cartão.
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}