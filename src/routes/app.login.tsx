import { createFileRoute, Link, Navigate, useSearch, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Mail, Lock, Store, User, Loader2 } from "lucide-react";
import { z } from "zod";
import { Logo } from "@/components/loopin/Logo";
import { WalletCard } from "@/components/loopin/WalletCard";
import { useAuth, routeForRole } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/app/login")({
  head: () => ({ meta: [{ title: "Estabelecimentos — Entrar no Loopin" }] }),
  validateSearch: (s: Record<string, unknown>) => ({
    plan: typeof s.plan === "string" ? s.plan : undefined,
  }),
  component: AppLogin,
});

const loginSchema = z.object({
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres").max(72),
});
const signupSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Informe seu nome").max(120),
  tenant: z.string().trim().min(2, "Informe o nome do estabelecimento").max(120),
});

function AppLogin() {
  const { user, loading, initialized, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const search = useSearch({ from: "/app/login" });
  const [mode, setMode] = useState<"login" | "signup">(search.plan ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [tenant, setTenant] = useState("");
  const [busy, setBusy] = useState(false);

  // Redirecionamento reativo para garantir que nunca permaneça em /app/login se autenticado
  const [lastUserJson, setLastUserJson] = useState(JSON.stringify(user));
  const currentUserJson = JSON.stringify(user);
  if (currentUserJson !== lastUserJson) {
    setLastUserJson(currentUserJson);
    if (user) {
      if (user.role === "ESTABLISHMENT" && search.plan) {
        console.log("[auth] redirecionando estabelecimento já autenticado com plano via render");
        void navigate({ to: "/app/checkout", search: { plan: search.plan }, replace: true });
      } else {
        const destination = user.role === "ESTABLISHMENT" ? "/app/dashboard" : routeForRole(user.role);
        console.log("[auth] usuário autenticado em /app/login, redirecionando via render", { destino: destination, papel: user.role });
        void navigate({ to: destination, replace: true });
      }
    }
  }

  // Só esconde o formulário enquanto a sessão é hidratada na primeira vez.
  // Depois de inicializado, mantemos o form acessível mesmo durante refreshes de token.
  if (!initialized) {
    return (
      <div className="min-h-screen grid place-items-center text-sm text-slate-300">
        Entrando no painel…
      </div>
    );
  }

  if (user) {
    if (user.role === "ESTABLISHMENT" && search.plan) {
      return <Navigate to="/app/checkout" search={{ plan: search.plan }} replace />;
    }
    const destination = user.role === "ESTABLISHMENT" ? "/app/dashboard" : routeForRole(user.role);
    return <Navigate to={destination} replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const parsed = signupSchema.safeParse({ email, password, name, tenant });
        if (!parsed.success) return toast.error(parsed.error.issues[0].message);
        const { error } = await signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          name: parsed.data.name,
          tenant: parsed.data.tenant,
          expectedRole: "ESTABLISHMENT",
        });
        if (error) return toast.error(error);
        toast.success("Conta criada. Bem-vindo ao Loopin!");
        
        // Redirecionamento explícito após signup
        console.log("[auth] cadastro de estabelecimento bem-sucedido, redirecionando...");
        void navigate({ to: "/app/dashboard", replace: true });
      } else {
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) return toast.error(parsed.error.issues[0].message);
        const { error } = await signIn(parsed.data.email, parsed.data.password);
        if (error) return toast.error(error);
        toast.success("Bem-vindo de volta");
        
        // Redirecionamento explícito após login
        const destination = "/app/dashboard";
        console.log("[auth] login de estabelecimento bem-sucedido, redirecionando imediatamente para", destination);
        void navigate({ to: destination, replace: true });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    if (!email.trim()) return toast.error("Informe seu e-mail acima primeiro.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return toast.error(error.message);
    toast.success("Enviamos um link para redefinir sua senha.");
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col px-8 sm:px-12 lg:px-20 py-10">
        <a href="https://loopinfidelidade.lovable.app/"><Logo /></a>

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

          <form onSubmit={handleSubmit} className="mt-8 space-y-3">
            {mode === "signup" && (
              <>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <input
                    type="text" required value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-blue/50 transition placeholder:text-slate-500"
                    placeholder="Seu nome"
                  />
                </div>
                <div className="relative">
                  <Store className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                  <input
                    type="text" required value={tenant} onChange={(e) => setTenant(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-blue/50 transition placeholder:text-slate-500"
                    placeholder="Nome do estabelecimento"
                  />
                </div>
              </>
            )}
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
              <input
                type="email" required autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-blue/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
                placeholder="email@empresa.com"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
              <input
                type="password" required minLength={8}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-blue/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
                placeholder={mode === "login" ? "Sua senha" : "Mín. 8 caracteres"}
              />
            </div>
            <button
              type="submit" disabled={busy}
              className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition active:scale-[0.99] shadow-glow-blue disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <>
                {mode === "login" ? "Entrar no painel" : "Criar conta"} <ArrowRight className="size-4" />
              </>}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs">
            <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="text-accent-blue hover:underline font-medium">
              {mode === "login" ? "Ainda não é cliente? Criar conta" : "Já tenho conta — entrar"}
            </button>
            {mode === "login" && (
              <button onClick={handleReset} className="text-slate-400 hover:text-white">Esqueci minha senha</button>
            )}
          </div>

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