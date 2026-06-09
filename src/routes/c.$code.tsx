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
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(`loopin:card:${code}`);
    if (saved) navigate({ to: "/card/$id", params: { id: saved }, replace: true });
  }, [code, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const { cardId } = await enroll({ data: { code, name: name.trim(), phone: phone.trim() } });
      localStorage.setItem(`loopin:card:${code}`, cardId);
      navigate({ to: "/card/$id", params: { id: cardId }, replace: true });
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
            <label className="text-xs uppercase tracking-widest text-slate-400">Nome</label>
            <input
              required minLength={2} value={name} onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full bg-space-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="Seu nome"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-slate-400">Telefone</label>
            <input
              required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full bg-space-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="(11) 99999-9999"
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