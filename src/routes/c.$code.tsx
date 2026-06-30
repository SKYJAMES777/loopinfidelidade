import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { enrollByStoreCode } from "@/lib/enrollment.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/c/$code")({
  ssr: false,
  head: () => ({ meta: [{ title: "Cadastro — Loopin" }] }),
  component: EnrollPage,
});

function EnrollPage() {
  const { code } = Route.useParams();
  const navigate = useNavigate();
  const enroll = useServerFn(enrollByStoreCode);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(`loopin:token:${code}`);
    if (saved) navigate({ to: "/w/$token", params: { token: saved }, replace: true });
  }, [code, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const { cardId, publicToken } = await enroll({ data: { code, name: name.trim(), cpf: cpf.trim(), email: email.trim() } });
      localStorage.setItem(`loopin:token:${code}`, publicToken);
      localStorage.setItem(`loopin:card:${code}`, cardId);
      // Pede permissões opcionais antes de redirecionar.
      try {
        if (typeof Notification !== "undefined" && Notification.permission === "default") {
          await Notification.requestPermission().catch(() => {});
        }
        if (typeof navigator !== "undefined" && navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(() => {}, () => {}, { timeout: 4000 });
        }
      } catch { /* opcional */ }
      navigate({ to: "/w/$token", params: { token: publicToken }, replace: true });
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Falha ao cadastrar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative bg-space-950">
      <AmbientGlows />
      <div className="relative max-w-md mx-auto px-5 pt-10 pb-16 space-y-8">
        <header className="flex justify-center"><Logo /></header>
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-white">Crie seu cartão fidelidade</h1>
          <p className="text-sm text-slate-400">Preencha seus dados para começar a acumular pontos.</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white/[0.03] border border-white/5 p-6">
          <div>
            <label className="text-xs uppercase tracking-widest text-slate-400">Nome completo</label>
            <input
              required minLength={2} value={name} onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full bg-space-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="Seu nome completo"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-slate-400">CPF</label>
            <input
              required inputMode="numeric" value={cpf} onChange={(e) => setCpf(maskCpf(e.target.value))}
              maxLength={14}
              className="mt-1 w-full bg-space-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="000.000.000-00"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-slate-400">E-mail</label>
            <input
              required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full bg-space-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="voce@email.com"
            />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-full bg-white text-space-950 font-semibold hover:bg-slate-200 disabled:opacity-50 transition">
            {loading ? "Criando…" : "Criar cartão"}
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-500">Ao continuar você concorda em receber comunicações deste estabelecimento.</p>
      </div>
    </div>
  );
}

function maskCpf(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}