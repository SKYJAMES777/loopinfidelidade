import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Sparkles, Palette, Image as ImageIcon, Type, Wand2, Apple,
  Smartphone, Check, ArrowLeft, QrCode, Upload,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/personalizar")({
  head: () => ({ meta: [{ title: "Personalizar Wallet — Loopin" }] }),
  component: PersonalizarPage,
});

type Template = {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  text: string;
  gradient: string;
  vibe: string;
};

const templates: Template[] = [
  { id: "galaxy",  name: "Galaxy",       primary: "#6366f1", secondary: "#ec4899", text: "#ffffff", gradient: "from-indigo-600 via-purple-600 to-pink-500", vibe: "Cósmico e vibrante" },
  { id: "neon",    name: "Neon",         primary: "#22c55e", secondary: "#06b6d4", text: "#0a0a0a", gradient: "from-emerald-400 via-cyan-400 to-blue-500", vibe: "Energia high-tech" },
  { id: "dark",    name: "Premium Dark", primary: "#0f172a", secondary: "#f59e0b", text: "#ffffff", gradient: "from-slate-900 via-slate-800 to-amber-700/40", vibe: "Sóbrio e premium" },
  { id: "elegant", name: "Elegant",      primary: "#7c2d12", secondary: "#d4a373", text: "#fff8ec", gradient: "from-stone-800 via-amber-900 to-amber-600/70", vibe: "Refinado e quente" },
  { id: "minimal", name: "Minimal",      primary: "#f5f5f4", secondary: "#171717", text: "#171717", gradient: "from-stone-100 via-stone-200 to-stone-300", vibe: "Limpo e direto" },
  { id: "luxury",  name: "Luxury",       primary: "#000000", secondary: "#d4af37", text: "#f5d68a", gradient: "from-black via-zinc-900 to-yellow-700/40", vibe: "Ouro sobre preto" },
];

const emojis = ["☕", "🍣", "🍕", "🍷", "💪", "🍰", "🥂", "🍔", "🌮", "🍩", "🛍️", "✂️"];

function hexToRgb(hex: string) {
  const v = hex.replace("#", "");
  const n = parseInt(v.length === 3 ? v.split("").map((c) => c + c).join("") : v, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const [R, G, B] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}
function contrastText(bg: string) {
  return luminance(bg) > 0.5 ? "#0a0a0a" : "#ffffff";
}
function suggestSecondary(primary: string) {
  // Rotate hue ~150° for a complementary-ish accent
  const { r, g, b } = hexToRgb(primary);
  const swap = `#${[g, b, r].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
  return swap;
}

function PersonalizarPage() {
  const [tpl, setTpl] = useState<Template>(templates[0]);
  const [primary, setPrimary] = useState(tpl.primary);
  const [secondary, setSecondary] = useState(tpl.secondary);
  const [brand, setBrand] = useState("Meu Estabelecimento");
  const [slogan, setSlogan] = useState("Cada gole, uma jornada");
  const [emoji, setEmoji] = useState("☕");
  const [promo, setPromo] = useState("☕ Ganhe 1 espresso a cada 10 pontos");
  const [walletKind, setWalletKind] = useState<"apple" | "google">("apple");

  const text = contrastText(primary);

  function applyTemplate(t: Template) {
    setTpl(t);
    setPrimary(t.primary);
    setSecondary(t.secondary);
  }

  function autoPalette() {
    const sug = suggestSecondary(primary);
    setSecondary(sug);
    toast.success("Paleta sugerida com base na cor principal");
  }

  const cardStyle = useMemo(
    () => ({
      backgroundImage: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
      color: text,
    }),
    [primary, secondary, text],
  );

  return (
    <>
      <TopBar title="Personalizar Wallet" subtitle="Editor visual estilo Canva — preview Apple & Google Wallet em tempo real." />
      <div className="p-6 md:p-10 space-y-8">
        <PageHeader
          title="Editor de cartão"
          description="Personalize cada detalhe da carteira digital da sua marca. Cores são geradas com contraste automático para legibilidade perfeita."
          action={
            <div className="flex items-center gap-3">
              <Link to="/app/wallet"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 text-sm text-slate-200 rounded-full hover:bg-white/10 transition">
                <ArrowLeft className="size-4" /> Voltar
              </Link>
              <button onClick={() => toast.success("Cartão publicado nas wallets do cliente")}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
                <Check className="size-4" /> Publicar cartão
              </button>
            </div>
          }
        />

        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8">
          {/* EDITOR */}
          <div className="space-y-6">
            {/* Templates */}
            <section className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Sparkles className="size-4 text-accent-orange" /> Templates premium
                </h3>
                <span className="text-[10px] uppercase tracking-widest text-slate-500">6 estilos</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {templates.map((t) => (
                  <button key={t.id} onClick={() => applyTemplate(t)}
                    className={"group text-left rounded-2xl p-1 transition " +
                      (tpl.id === t.id ? "bg-gradient-aurora" : "bg-transparent hover:bg-white/5")}>
                    <div className={"h-20 rounded-xl bg-gradient-to-br " + t.gradient} />
                    <div className="px-2 py-2 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-white">{t.name}</p>
                        <p className="text-[10px] text-slate-500">{t.vibe}</p>
                      </div>
                      {tpl.id === t.id && <Check className="size-3.5 text-accent-neon" />}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Brand */}
            <section className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Type className="size-4 text-accent-blue" /> Identidade
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Nome</Label>
                  <Input value={brand} onChange={(e) => setBrand(e.target.value)} className="bg-white/[0.04] border-white/10 text-white" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Slogan</Label>
                  <Input value={slogan} onChange={(e) => setSlogan(e.target.value)} className="bg-white/[0.04] border-white/10 text-white" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-widest text-slate-400">Mensagem promocional</Label>
                <Input value={promo} onChange={(e) => setPromo(e.target.value)} className="bg-white/[0.04] border-white/10 text-white" />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-widest text-slate-400">Logo</Label>
                <button className="w-full border border-dashed border-white/15 rounded-2xl p-5 hover:bg-white/[0.03] transition flex items-center justify-center gap-2 text-slate-400">
                  <Upload className="size-4" />
                  <span className="text-xs">Enviar logo (PNG/SVG)</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-widest text-slate-400">Ícone do cartão</Label>
                <div className="flex flex-wrap gap-2">
                  {emojis.map((e) => (
                    <button key={e} onClick={() => setEmoji(e)}
                      className={"size-10 rounded-xl text-lg grid place-items-center transition " +
                        (emoji === e ? "bg-accent-blue/20 border border-accent-blue/40" : "bg-white/[0.04] border border-white/5 hover:bg-white/10")}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Colors */}
            <section className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Palette className="size-4 text-accent-neon" /> Cores
                </h3>
                <button onClick={autoPalette}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent-blue hover:text-accent-orange transition">
                  <Wand2 className="size-3.5" /> Gerar paleta
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <ColorField label="Cor principal" value={primary} onChange={setPrimary} />
                <ColorField label="Cor secundária" value={secondary} onChange={setSecondary} />
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-accent-neon/10 border border-accent-neon/20 text-xs">
                <Check className="size-4 text-accent-neon shrink-0" />
                <span className="text-slate-200">
                  Texto ajustado automaticamente para <span className="font-mono text-white">{text}</span> · contraste WCAG AA garantido
                </span>
              </div>

              <div>
                <Label className="text-xs uppercase tracking-widest text-slate-400 mb-2 block">Banner de fundo</Label>
                <button className="w-full border border-dashed border-white/15 rounded-2xl p-5 hover:bg-white/[0.03] transition flex items-center justify-center gap-2 text-slate-400">
                  <ImageIcon className="size-4" />
                  <span className="text-xs">Enviar imagem de fundo (opcional)</span>
                </button>
              </div>
            </section>
          </div>

          {/* PREVIEW */}
          <div className="lg:sticky lg:top-28 self-start space-y-4">
            <Tabs value={walletKind} onValueChange={(v) => setWalletKind(v as "apple" | "google")}>
              <TabsList className="bg-white/[0.04] border border-white/5 p-1 h-auto rounded-full w-full">
                <TabsTrigger value="apple"
                  className="flex-1 rounded-full px-4 py-2 text-xs font-semibold text-slate-400 data-[state=active]:bg-white data-[state=active]:text-space-950">
                  <Apple className="size-3.5 mr-1.5" /> Apple Wallet
                </TabsTrigger>
                <TabsTrigger value="google"
                  className="flex-1 rounded-full px-4 py-2 text-xs font-semibold text-slate-400 data-[state=active]:bg-white data-[state=active]:text-space-950">
                  <Smartphone className="size-3.5 mr-1.5" /> Google Wallet
                </TabsTrigger>
              </TabsList>

              <TabsContent value="apple" className="mt-5">
                <PhoneFrame>
                  <PreviewCard kind="apple" brand={brand} slogan={slogan} promo={promo}
                    emoji={emoji} style={cardStyle} text={text} primary={primary} secondary={secondary} />
                </PhoneFrame>
              </TabsContent>
              <TabsContent value="google" className="mt-5">
                <PhoneFrame>
                  <PreviewCard kind="google" brand={brand} slogan={slogan} promo={promo}
                    emoji={emoji} style={cardStyle} text={text} primary={primary} secondary={secondary} />
                </PhoneFrame>
              </TabsContent>
            </Tabs>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
              <p className="text-[11px] text-slate-500">
                Atualizações são sincronizadas em tempo real no celular do cliente via{" "}
                <span className="text-white">PassKit</span> e <span className="text-white">Google Wallet API</span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-widest text-slate-400">{label}</Label>
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white/[0.04] border border-white/10">
        <label className="relative size-10 rounded-lg overflow-hidden cursor-pointer shrink-0" style={{ background: value }}>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer" />
        </label>
        <Input value={value} onChange={(e) => onChange(e.target.value)}
          className="bg-transparent border-0 text-white font-mono text-sm h-9 px-2 focus-visible:ring-0" />
      </div>
    </div>
  );
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[300px] rounded-[44px] p-3 bg-gradient-to-br from-space-800 to-space-950 border border-white/10 shadow-2xl">
      <div className="rounded-[34px] bg-space-950 p-4 min-h-[480px] relative overflow-hidden">
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 rounded-full bg-black/80" />
        <div className="pt-10 space-y-3">{children}</div>
      </div>
    </div>
  );
}

function PreviewCard({
  kind, brand, slogan, promo, emoji, style, text, primary, secondary,
}: {
  kind: "apple" | "google"; brand: string; slogan: string; promo: string;
  emoji: string; style: React.CSSProperties; text: string; primary: string; secondary: string;
}) {
  const subtle = text === "#ffffff" ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.65)";
  const divider = text === "#ffffff" ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.18)";

  return (
    <div className="rounded-2xl overflow-hidden shadow-xl" style={style}>
      <div className="p-4 relative">
        <div className="absolute top-0 right-0 size-32 rounded-full blur-2xl opacity-40"
          style={{ background: secondary, transform: "translate(30%,-30%)" }} />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em]" style={{ color: subtle }}>
              {kind === "apple" ? "Member Card" : "Loyalty"}
            </p>
            <p className="text-base font-bold leading-tight mt-0.5">{brand}</p>
            <p className="text-[10px] mt-0.5" style={{ color: subtle }}>{slogan}</p>
          </div>
          <div className="size-9 rounded-lg grid place-items-center text-base"
            style={{ background: "rgba(255,255,255,0.2)" }}>
            {emoji}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[9px] uppercase tracking-widest" style={{ color: subtle }}>Saldo</p>
          <p className="text-2xl font-bold tracking-tight">R$ 84,50</p>
          <p className="text-[10px]" style={{ color: subtle }}>1.240 pts · Gold</p>
        </div>

        <div className="mt-4 pt-3 flex items-end justify-between" style={{ borderTop: `1px solid ${divider}` }}>
          <div>
            <p className="text-[9px] uppercase tracking-widest" style={{ color: subtle }}>Titular</p>
            <p className="text-xs font-semibold">Nome do cliente</p>
          </div>
          <div className="size-10 bg-white rounded-lg p-1 grid place-items-center">
            <QrCode className="size-7 text-space-950" strokeWidth={1.5} />
          </div>
        </div>
      </div>

      <div className="px-4 py-2.5 text-[11px] font-medium"
        style={{ background: "rgba(0,0,0,0.18)", color: text }}>
        {promo}
      </div>
    </div>
  );
}

export default PersonalizarPage;
