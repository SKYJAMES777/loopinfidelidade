import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Mail, Lock, ShieldCheck, Loader2 } from "lucide-react";
import { z } from "zod";
import { Logo } from "@/components/loopin/Logo";
import { useAuth, routeForRole } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Super Admin — Entrar no Loopin" }] }),
  component: AdminLogin,
});

const schema = z.object({
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres").max(72),
});

function AdminLogin() {
  const { user, loading, initialized, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  // Redirecionamento reativo para garantir que nunca permaneça em /admin/login se autenticado
  const hasUser = !!user;
  const userRole = user?.role;
  const userEnabled = user?.enabled;
  
  useState(() => {
    // Efeito de montagem inicial ou mudança de estado de usuário
    if (user) {
      const destination = user.role === "SUPER_ADMIN" ? "/admin/dashboard" : routeForRole(user.role);
      console.log("[auth] usuário autenticado em /admin/login, redirecionando via estado", { destino: destination, papel: user.role });
      void navigate({ to: destination, replace: true });
    }
  });

  const [lastUserJson, setLastUserJson] = useState(JSON.stringify(user));
  const currentUserJson = JSON.stringify(user);
  if (currentUserJson !== lastUserJson) {
    setLastUserJson(currentUserJson);
    if (user) {
      const destination = user.role === "SUPER_ADMIN" ? "/admin/dashboard" : routeForRole(user.role);
      console.log("[auth] usuário autenticado em /admin/login, redirecionando via render", { destino: destination, papel: user.role });
      void navigate({ to: destination, replace: true });
    }
  }

  if (!initialized) {
    return (
      <div className="min-h-screen grid place-items-center px-6 py-16 text-sm text-slate-300">
        Entrando no painel…
      </div>
    );
  }

  if (user) {
    const destination = user.role === "SUPER_ADMIN" ? "/admin/dashboard" : routeForRole(user.role);
    console.log("[auth] usuário autenticado em /admin/login, redirecionando via Navigate", { destino: destination, papel: user.role });
    return <Navigate to={destination} replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    try {
      if (mode === "signup") {
        // Authorization is enforced server-side by the handle_new_user trigger,
        // which only grants SUPER_ADMIN to a hardcoded staff allowlist.
        // Any other email signing up here is silently created as ESTABLISHMENT.
        const { error } = await signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          name: "Loopin Admin",
          expectedRole: "SUPER_ADMIN",
        });
        if (error) return toast.error(error);
        toast.success("Conta criada. Se seu e-mail estiver autorizado, o acesso de Super Admin será aplicado automaticamente.");
      } else {
        const { error } = await signIn(parsed.data.email, parsed.data.password);
        if (error) return toast.error(error);
        toast.success("Bem-vindo de volta");
        
        // Redirecionamento explícito e imediato pós-login
        console.log("[auth] login de admin bem-sucedido, redirecionando imediatamente para /admin/dashboard");
        void navigate({ to: "/admin/dashboard", replace: true });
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
    <div className="min-h-screen grid place-items-center px-6 py-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <a href="https://loopinfidelidade.lovable.app/" className="inline-block mb-10"><Logo /></a>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-orange/30 bg-accent-orange/10 text-[10px] uppercase tracking-widest text-accent-orange font-bold mb-5">
          <ShieldCheck className="size-3" /> Acesso Super Admin
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          {mode === "login" ? "Painel Loopin" : "Criar Super Admin"}
        </h1>
        <p className="text-sm text-slate-400 mt-2">
          {mode === "login"
            ? "Acesso restrito ao time Loopin (estabelecimentos, planos e cobranças)."
            : "Apenas admin@loopin.com pode ser registrado como Super Admin."}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-3">
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <input
              type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-orange/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
              placeholder="admin@loopin.com"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <input
              type="password" required minLength={8}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-orange/50 focus:bg-white/[0.05] transition placeholder:text-slate-500"
              placeholder={mode === "login" ? "Sua senha" : "Mín. 8 caracteres"}
            />
          </div>
          <button
            type="submit" disabled={busy}
            className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <>
              {mode === "login" ? "Entrar no painel" : "Criar conta admin"} <ArrowRight className="size-4" />
            </>}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs">
          <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="text-accent-orange hover:underline">
            {mode === "login" ? "Primeira vez? Criar conta admin" : "Já tenho conta — entrar"}
          </button>
          {mode === "login" && (
            <button onClick={handleReset} className="text-slate-400 hover:text-white">Esqueci minha senha</button>
          )}
        </div>

        <p className="mt-6 text-xs text-slate-500 text-center">
          Sou estabelecimento — <Link to="/app/login" className="text-accent-blue hover:underline">acessar painel B2B</Link>
        </p>
      </motion.div>
    </div>
  );
}