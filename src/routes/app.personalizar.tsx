import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, ArrowLeft, QrCode, Save, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import {
  DEFAULT_WALLET_DESIGN,
  getMyEstablishment,
  getMyWalletDesign,
  updateMyWalletDesign,
  type WalletDesign,
  type WalletTemplate,
} from "@/lib/establishment-profile.functions";

export const Route = createFileRoute("/app/personalizar")({
  head: () => ({ meta: [{ title: "Personalizar Wallet — Loopin" }] }),
  component: PersonalizarPage,
});

type TemplateDef = {
  id: WalletTemplate;
  name: string;
  vibe: string;
  surface: string; // tailwind classes for the thumb preview
};

const TEMPLATES: TemplateDef[] = [
  { id: "modern",   name: "Moderno",     vibe: "Gradiente vibrante",   surface: "bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-pink-500" },
  { id: "minimal",  name: "Minimalista", vibe: "Limpo e direto",       surface: "bg-gradient-to-br from-stone-100 to-stone-300" },
  { id: "dark",     name: "Escuro",      vibe: "Sóbrio e premium",     surface: "bg-gradient-to-br from-slate-900 to-slate-700" },
  { id: "light",    name: "Claro",       vibe: "Suave e elegante",     surface: "bg-gradient-to-br from-white to-slate-200" },
];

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

function PersonalizarPage() {
  const qc = useQueryClient();
  const getDesign = useServerFn(getMyWalletDesign);
  const getEst = useServerFn(getMyEstablishment);
  const saveDesign = useServerFn(updateMyWalletDesign);

  const designQ = useQuery({ queryKey: ["my-wallet-design"], queryFn: () => getDesign() });
  const estQ = useQuery({ queryKey: ["my-establishment"], queryFn: () => getEst() });

  const [design, setDesign] = useState<WalletDesign>(DEFAULT_WALLET_DESIGN);

  useEffect(() => {
    if (designQ.data) setDesign(designQ.data);
  }, [designQ.data]);

  const save = useMutation({
    mutationFn: (d: WalletDesign) => saveDesign({ data: d }),
    onSuccess: (d) => {
      qc.setQueryData(["my-wallet-design"], d);
      toast.success("Cartão atualizado");
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Falha ao salvar"),
  });

  const brand = estQ.data?.fantasy_name || estQ.data?.name || "Seu estabelecimento";

  return (
    <>
      <TopBar title="Personalizar Wallet" subtitle="Escolha um template, ajuste as cores e a logo. Pronto." />
      <div className="p-6 md:p-10 space-y-8">
        <PageHeader
          title="Editor de cartão"
          description="Apenas o visual é editável. Nome, categoria, pontos e QR Code são preenchidos automaticamente."
          action={
            <div className="flex items-center gap-3">
              <Link to="/app/wallet"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 text-sm text-slate-200 rounded-full hover:bg-white/10 transition">
                <ArrowLeft className="size-4" /> Voltar
              </Link>
              <button
                onClick={() => save.mutate(design)}
                disabled={save.isPending || designQ.isLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition disabled:opacity-60">
                <Save className="size-4" /> {save.isPending ? "Salvando…" : "Salvar"}
              </button>
            </div>
          }
        />

        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8">
          {/* EDITOR */}
          <div className="space-y-6">
            <section className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-white font-semibold mb-4">Template</h3>
              <div className="grid grid-cols-2 gap-3">
                {TEMPLATES.map((t) => {
                  const active = design.template === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setDesign((d) => ({ ...d, template: t.id }))}
                      className={"text-left rounded-2xl p-1 transition " +
                        (active ? "bg-gradient-aurora" : "bg-transparent hover:bg-white/5")}
                    >
                      <div className={"h-20 rounded-xl " + t.surface} />
                      <div className="px-2 py-2 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-white">{t.name}</p>
                          <p className="text-[10px] text-slate-500">{t.vibe}</p>
                        </div>
                        {active && <Check className="size-3.5 text-accent-neon" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
              <h3 className="text-white font-semibold">Cores</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <ColorField
                  label="Cor principal"
                  value={design.primary}
                  onChange={(v) => setDesign((d) => ({ ...d, primary: v }))}
                />
                <ColorField
                  label="Cor secundária"
                  value={design.secondary}
                  onChange={(v) => setDesign((d) => ({ ...d, secondary: v }))}
                />
              </div>
            </section>

            <section className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-3">
              <h3 className="text-white font-semibold">Logo</h3>
              <Label className="text-xs uppercase tracking-widest text-slate-400">URL da logo</Label>
              <Input
                value={design.logo_url ?? ""}
                onChange={(e) =>
                  setDesign((d) => ({ ...d, logo_url: e.target.value.trim() || null }))
                }
                placeholder="https://…/logo.png"
                className="bg-white/[0.04] border-white/10 text-white"
              />
              <p className="text-[11px] text-slate-500">
                Cole o link da imagem da sua marca (PNG ou SVG). Deixe em branco para usar apenas a iniciail do nome.
              </p>
            </section>
          </div>

          {/* PREVIEW */}
          <div className="lg:sticky lg:top-28 self-start space-y-4">
            <PhoneFrame>
              <PreviewCard design={design} brand={brand} />
            </PhoneFrame>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
              <p className="text-[11px] text-slate-500">
                Nome do cliente, categoria, saldo de pontos e QR Code são preenchidos automaticamente.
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

function templateSurface(design: WalletDesign): React.CSSProperties {
  const { template, primary, secondary } = design;
  switch (template) {
    case "minimal":
      return { background: "#ffffff", color: "#0a0a0a", border: `1px solid ${primary}` };
    case "dark":
      return { background: `linear-gradient(160deg, #0b1220 0%, ${primary} 100%)`, color: "#ffffff" };
    case "light":
      return { background: `linear-gradient(160deg, #ffffff 0%, ${secondary}33 100%)`, color: "#0a0a0a" };
    case "modern":
    default:
      return {
        backgroundImage: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
        color: contrastText(primary),
      };
  }
}

function PreviewCard({ design, brand }: { design: WalletDesign; brand: string }) {
  const style = templateSurface(design);
  const text = (style.color as string) || "#fff";
  const subtle = text === "#ffffff" ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.65)";
  const divider = text === "#ffffff" ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.18)";

  return (
    <div className="rounded-2xl overflow-hidden shadow-xl" style={style}>
      <div className="p-4 relative">
        <div className="absolute top-0 right-0 size-32 rounded-full blur-2xl opacity-40"
          style={{ background: design.secondary, transform: "translate(30%,-30%)" }} />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em]" style={{ color: subtle }}>
              Cartão fidelidade
            </p>
            <p className="text-base font-bold leading-tight mt-0.5">{brand}</p>
          </div>
          <div className="size-10 rounded-lg overflow-hidden grid place-items-center text-base font-bold"
            style={{ background: "rgba(255,255,255,0.2)", color: text }}>
            {design.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={design.logo_url} alt="logo" className="size-full object-cover"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
            ) : (
              <span>{brand.charAt(0).toUpperCase()}</span>
            )}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[9px] uppercase tracking-widest" style={{ color: subtle }}>Saldo de pontos</p>
          <p className="text-2xl font-bold tracking-tight">1.240 pts</p>
          <p className="text-[10px]" style={{ color: subtle }}>Categoria: Gold</p>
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
    </div>
  );
}

// keep import used
void ImageIcon;
