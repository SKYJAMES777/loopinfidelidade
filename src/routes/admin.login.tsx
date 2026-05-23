import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Mail, Lock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/loopin/Logo";
import { useAuth, routeForRole } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Super Admin — Entrar no Loopin" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [email, setEmail] = useState("admin@loopin.com");

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") navigate({ to: "/admin" });
  }, [user, navigate]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const u = login(email);
    if (!u) return toast.error("Conta administrativa não encontrada.");
    if (u.role !== "SUPER_ADMIN") {
      toast.error("Esta área é exclusiva para administradores Loopin.");
      navigate({ to: routeForRole(u.role) });
      return;
    }
    toast.success(`Bem-vindo, ${u.name}`);
    navigate({ to: "/admin" });
  }

  return (
    <div className="min-h-screen grid place-items-center px-6 py-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Link to="/" className="inline-block mb-10"><Logo /></Link>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-orange/30 bg-accent-orange/10 text-[10px] uppercase tracking-widest text-accent-orange font-bold mb-5">
          <ShieldCheck className="size-3" /> Acesso Super Admin
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Painel Loopin</h1>
        <p className="text-sm text-slate-400 mt-2">Acesso restrito ao time Loopin (estabelecimentos, planos e cobranças).</p>

        <form onSubmit={handleLogin} className="mt-8 space-y-3">
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-orange/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
              placeholder="admin@loopin.com"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <input
              type="password" required defaultValue="demo1234"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-orange/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
              placeholder="Senha"
            />
          </div>
          <button
            type="submit"
            className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition active:scale-[0.99]"
          >
            Entrar no painel <ArrowRight className="size-4" />
          </button>
        </form>

        <p className="mt-6 text-xs text-slate-500 text-center">
          Sou estabelecimento — <Link to="/app/login" className="text-accent-blue hover:underline">acessar painel B2B</Link>
        </p>
      </motion.div>
    </div>
  );
}