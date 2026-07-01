import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { enrollByStoreCode, getStorePublicInfo, type StorePublicInfo } from "@/lib/enrollment.functions";
import { Sparkles, Gift, Smartphone } from "lucide-react";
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
  const fetchStore = useServerFn(getStorePublicInfo);
  const [store, setStore] = useState<StorePublicInfo | null>(null);
  const [storeErr, setStoreErr] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [duplicate, setDuplicate] = useState<{ token: string; sameDevice: boolean } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(`loopin:token:${code}`);
    if (saved) navigate({ to: "/w/$token", params: { token: saved }, replace: true });
  }, [code, navigate]);

  useEffect(() => {
    let cancel = false;
    fetchStore({ data: { code } })
      .then((s) => { if (!cancel) setStore(s); })
      .catch((e) => { if (!cancel) setStoreErr(e instanceof Error ? e.message : "QR inválido."); });
    return () => { cancel = true; };
  }, [code, fetchStore]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const { cardId, publicToken, duplicate: isDup } = await enroll({
        data: {
          code,
          name: name.trim(),
          cpf: cpf.trim(),
          phone: phone.trim(),
          email: email.trim() ? email.trim() : null,
        },
      });
      if (isDup) {
        const savedToken = localStorage.getItem(`loopin:token:${code}`);
        setDuplicate({ token: publicToken, sameDevice: savedToken === publicToken });
        return;
      }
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

  if (storeErr) {
    return (
      <div className="min-h-screen relative bg-space-950 grid place-items-center px-6">
        <AmbientGlows />
        <div className="relative text-center space-y-3 max-w-sm">
          <Logo />
          <h1 className="text-xl font-bold text-white">QR Code inválido</h1>
          <p className="text-sm text-slate-400">{storeErr}</p>
        </div>
      </div>
    );
  }

  if (duplicate) {
    return (
      <div className="min-h-[100dvh] relative bg-space-950">
        <AmbientGlows />
        <div className="relative max-w-md mx-auto px-4 sm:px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(4rem,calc(env(safe-area-inset-bottom)+3rem))] space-y-6">
          <header className="flex justify-center"><Logo /></header>
          <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-6 text-center space-y-4">
            <div className="size-14 mx-auto rounded-full grid place-items-center bg-amber-500/15 text-amber-300">
              <Sparkles className="size-6" />
            </div>
            <h2 className="text-xl font-bold text-white">CPF já cadastrado</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Este CPF já está cadastrado neste programa de fidelidade.
            </p>
            <div className="space-y-2 pt-2">
              {duplicate.sameDevice && (
                <button
                  type="button"
                  onClick={() => navigate({ to: "/w/$token", params: { token: duplicate.token }, replace: true })}
                  className="w-full py-3 rounded-full bg-white text-space-950 font-semibold hover:bg-slate-200 transition"
                >
                  Abrir meu Mini App
                </button>
              )}
              <button
                type="button"
                onClick={() => { setDuplicate(null); setCpf(""); }}
                className="w-full py-3 rounded-full bg-white/10 text-white font-medium hover:bg-white/15 transition"
              >
                Voltar ao formulário
              </button>
            </div>
            {!duplicate.sameDevice && (
              <p className="text-xs text-slate-500 pt-1">
                Se você já se cadastrou em outro dispositivo, entre em contato com o estabelecimento para recuperar o acesso ao seu cartão.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] relative bg-space-950">
      <AmbientGlows />
      <div className="relative max-w-md mx-auto px-4 sm:px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(5rem,calc(env(safe-area-inset-bottom)+4rem))] space-y-6">
        <header className="flex justify-center"><Logo /></header>

        {store && (
          <div
            className="rounded-3xl p-6 text-center space-y-4 border border-white/10"
            style={{ background: `linear-gradient(135deg, ${store.primary}33, ${store.secondary}33)` }}
          >
            {store.logoUrl ? (
              <img src={store.logoUrl} alt={store.name} className="size-20 rounded-2xl object-cover mx-auto bg-white/10" />
            ) : (
              <div className="size-20 rounded-2xl mx-auto grid place-items-center text-3xl font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${store.primary}, ${store.secondary})` }}>
                {store.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-300">{store.programName}</p>
              <h1 className="text-2xl font-bold text-white mt-1">{store.name}</h1>
            </div>
            {store.description && (
              <p className="text-sm text-slate-300/90 leading-relaxed">{store.description}</p>
            )}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <Benefit icon={<Sparkles className="size-4" />} label="Acumule pontos" />
              <Benefit icon={<Gift className="size-4" />} label="Resgate prêmios" />
              <Benefit icon={<Smartphone className="size-4" />} label="Mini App" />
            </div>
          </div>
        )}

        <div className="text-center">
          <h2 className="text-lg font-semibold text-white">Crie seu cartão fidelidade</h2>
          <p className="text-xs text-slate-400 mt-1">Leva menos de 30 segundos.</p>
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
            <label className="text-xs uppercase tracking-widest text-slate-400">Telefone</label>
            <input
              required inputMode="tel" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))}
              maxLength={16}
              className="mt-1 w-full bg-space-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="(11) 99999-9999"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-slate-400">E-mail <span className="opacity-60 normal-case tracking-normal">(opcional)</span></label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full bg-space-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="voce@email.com"
            />
          </div>
          <button type="submit" disabled={loading || !store} className="w-full py-3 rounded-full bg-white text-space-950 font-semibold hover:bg-slate-200 disabled:opacity-50 transition">
            {loading ? "Criando…" : "Entrar no programa"}
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-500">Ao continuar você concorda em receber comunicações deste estabelecimento.</p>
      </div>
    </div>
  );
}

function Benefit({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-[10px] text-slate-200">
      <span className="size-8 rounded-full grid place-items-center bg-white/10">{icon}</span>
      <span className="text-center leading-tight">{label}</span>
    </div>
  );
}

function maskPhone(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function maskCpf(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}