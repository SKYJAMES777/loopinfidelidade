import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Mail, Lock, Store } from "lucide-react";
import { Logo } from "@/components/loopin/Logo";
import { WalletCard } from "@/components/loopin/WalletCard";
import { useAuth, routeForRole } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/app/login")({
  head: () => ({ meta: [{ title: "Estabelecimentos — Entrar no Loopin" }] }),
  component: AppLogin,
});

function AppLogin() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("pizza@test.com");

  useEffect(() => {
    if (user?.role === "ESTABLISHMENT") navigate({ to: "/app" });
  }, [user, navigate]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const u = login(email);
    if (!u) return toast.error("Conta não encontrada. Fale com um especialista para criar a sua.");
    if (u.role !== "ESTABLISHMENT") {
      toast.error("Esta área é exclusiva para estabelecimentos.");
      navigate({ to: routeForRole(u.role) });
      return;
    }
    toast.success(`Bem-vindo, ${u.name}`);
    navigate({ to: "/app" });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col px-8 sm:px-12 lg:px-20 py-10">
        <Link to="/"><Logo /></Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-blue/30 bg-accent-blue/10 text-[10px] uppercase tracking-widest text-accent-blue font-bold mb-5 self-start">
            <Store className="size-3" /> Painel do Estabelecimento
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            {mode === "login" ? "Bem-vindo de volta" : "Crie sua conta"}
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            {mode === "login" ? "Acesse o painel SaaS do seu estabelecimento." : "Solicite acesso à plataforma Loopin."}
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-3">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-blue/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
                placeholder="email@empresa.com"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
              <input
                type="password" required defaultValue="demo1234"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-blue/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
                placeholder="Senha"
              />
            </div>
            <button
              type="submit"
              className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition active:scale-[0.99] shadow-glow-blue"
            >
              {mode === "login" ? "Entrar no painel" : "Solicitar demonstração"} <ArrowRight className="size-4" />
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-400 text-center">
            {mode === "login" ? "Ainda não é cliente Loopin? " : "Já tem conta? "}
            <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="text-accent-blue hover:underline font-medium">
              {mode === "login" ? "Falar com especialista" : "Entrar"}
            </button>
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
            É cliente final de um estabelecimento? Acesse seu cartão pelo QR Code da loja —
            o Loopin não exige login para consumidores.
          </div>
        </motion.div>

        <p className="text-xs text-slate-500 text-center">© {new Date().getFullYear()} Loopin</p>
      </div>

      <div className="hidden lg:flex relative items-center justify-center overflow-hidden border-l border-white/5 bg-gradient-to-br from-space-900 to-space-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(249,115,22,0.12),transparent_50%)]" />
        <div className="relative max-w-xs w-full">
          <motion.div
            initial={{ opacity: 0, y: 20, rotate: -10 }}
            animate={{ opacity: 1, y: 0, rotate: -6 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <WalletCard />
          </motion.div>
        </div>
      </div>
    </div>
  );
}