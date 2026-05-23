import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Mail, Lock, ShieldCheck, Store, User } from "lucide-react";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { WalletCard } from "@/components/loopin/WalletCard";
import { useAuth, routeForRole } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Entrar — Loopin" }, { name: "description", content: "Acesse seu painel Loopin." }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("pizza@test.com");

  function handleLogin(targetEmail?: string) {
    const e = (targetEmail ?? email).toLowerCase().trim();
    const u = login(e);
    if (!u) {
      toast.error("Conta não encontrada. Use uma das contas de teste abaixo.");
      return;
    }
    toast.success(`Bem-vindo, ${u.name}`);
    navigate({ to: routeForRole(u.role) });
  }

  const quickAccounts = [
    { email: "admin@loopin.com", label: "Super Admin", desc: "Painel global Loopin", icon: ShieldCheck, color: "text-accent-orange" },
    { email: "pizza@test.com", label: "Estabelecimento", desc: "Painel SaaS do lojista", icon: Store, color: "text-accent-blue" },
    { email: "cliente@test.com", label: "Cliente final", desc: "PWA mobile do consumidor", icon: User, color: "text-accent-neon" },
  ] as const;

  return (
    <div className="min-h-screen relative grid lg:grid-cols-2">
      <AmbientGlows />

      <div className="flex flex-col px-8 sm:px-12 lg:px-20 py-10">
        <Link to="/"><Logo /></Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto"
        >
          <h1 className="text-3xl font-bold text-white tracking-tight">
            {mode === "login" ? "Bem-vindo de volta" : "Crie sua conta"}
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            {mode === "login" ? "Entre no painel do seu estabelecimento." : "Solicite acesso à plataforma Loopin."}
          </p>

          <button
            onClick={() => handleLogin("pizza@test.com")}
            className="mt-8 w-full flex items-center justify-center gap-3 px-4 py-3 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/5 transition text-sm text-white"
          >
            <svg className="size-4" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5h-1.9V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16.1 19 13 24 13c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2c-.4.4 6.6-4.8 6.6-14.8 0-1.3-.1-2.3-.4-4z"/></svg>
            Continuar com Google
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-[11px] uppercase tracking-widest text-slate-500">ou com e-mail</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); handleLogin(); }}
            className="space-y-3"
          >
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

          <div className="mt-6">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Contas de teste</div>
            <div className="space-y-2">
              {quickAccounts.map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.email}
                    onClick={() => handleLogin(a.email)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition text-left"
                  >
                    <div className="size-9 rounded-lg bg-white/5 grid place-items-center">
                      <Icon className={`size-4 ${a.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white font-medium">{a.label}</div>
                      <div className="text-[11px] text-slate-500 truncate">{a.email}</div>
                    </div>
                    <span className="text-slate-500 text-xs">{a.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-sm text-slate-400 text-center">
            {mode === "login" ? "Ainda não é cliente Loopin? " : "Já tem conta? "}
            <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="text-accent-blue hover:underline font-medium">
              {mode === "login" ? "Falar com especialista" : "Entrar"}
            </button>
          </p>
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
          <div className="absolute -bottom-8 -right-6 max-w-[220px] glass rounded-2xl p-4 shadow-2xl">
            <div className="text-[10px] uppercase tracking-widest text-accent-neon font-bold mb-1">+ 150 pts creditados</div>
            <p className="text-xs text-slate-300">Alex acabou de visitar sua loja pela 12ª vez.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
