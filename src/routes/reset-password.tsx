import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { Lock, ArrowRight, Loader2 } from "lucide-react";
import { z } from "zod";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Redefinir senha — Loopin" }] }),
  component: ResetPassword,
});

const schema = z.object({
  password: z.string().min(8, "Mínimo 8 caracteres").max(72),
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ password });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Senha atualizada. Faça login novamente.");
    await supabase.auth.signOut();
    navigate({ to: "/login" });
    setTimeout(() => { window.location.href = "https://loopinfidelidade.lovable.app/"; }, 100);
  }

  return (
    <div className="min-h-screen relative grid place-items-center px-6 py-16">
      <AmbientGlows />
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <Logo />
        <h1 className="mt-10 text-3xl font-bold text-white tracking-tight">Definir nova senha</h1>
        <p className="text-sm text-slate-400 mt-2">
          Crie uma nova senha de pelo menos 8 caracteres.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-3">
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <input
              type="password" required minLength={8} autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm outline-none focus:border-accent-blue/50 transition placeholder:text-slate-500"
              placeholder="Nova senha"
            />
          </div>
          <button
            type="submit" disabled={busy}
            className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <>Atualizar senha <ArrowRight className="size-4" /></>}
          </button>
        </form>
      </motion.div>
    </div>
  );
}