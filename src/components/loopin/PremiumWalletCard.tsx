import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import type { WalletDesign } from "@/lib/establishment-profile.functions";

type Props = {
  establishmentName: string;
  customerName: string;
  points: number;
  tier: string;
  cardNumber?: string;
  qrPayload: string;
  design: WalletDesign;
};

export function PremiumWalletCard({
  establishmentName, customerName, points, tier, cardNumber, qrPayload, design,
}: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    QRCode.toCanvas(ref.current, qrPayload, {
      width: 260, margin: 0, color: { dark: "#000000", light: "#ffffff" },
    }).catch(() => {});
  }, [qrPayload]);

  const isLight = design.template === "light" || design.template === "minimal";
  const fg = isLight ? "#0b1020" : "#ffffff";
  const sub = isLight ? "rgba(11,16,32,0.65)" : "rgba(255,255,255,0.72)";
  const surfaceBg = design.template === "minimal"
    ? "#ffffff"
    : design.template === "light"
    ? `linear-gradient(135deg, ${design.secondary} 0%, #ffffff 100%)`
    : design.template === "dark"
    ? `linear-gradient(135deg, #0b1020 0%, ${design.primary} 100%)`
    : `linear-gradient(135deg, ${design.primary} 0%, ${design.secondary} 100%)`;

  return (
    <div
      className="relative w-full max-w-sm mx-auto rounded-[24px] sm:rounded-[28px] overflow-hidden shadow-2xl"
      style={{ background: surfaceBg, color: fg, aspectRatio: "1.586 / 1", minHeight: 200 }}
    >
      {/* subtle gloss */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(120% 80% at 0% 0%, rgba(255,255,255,0.18), transparent 60%)",
      }} />

      <div className="relative h-full p-4 sm:p-5 flex flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {design.logo_url ? (
              <img src={design.logo_url} alt="" className="size-10 rounded-xl object-cover bg-white/20" />
            ) : (
              <div className="size-10 rounded-xl grid place-items-center font-bold text-base"
                style={{ background: isLight ? "rgba(11,16,32,0.08)" : "rgba(255,255,255,0.18)" }}>
                {establishmentName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold opacity-70">Fidelidade</p>
              <p className="text-sm font-semibold truncate">{establishmentName}</p>
            </div>
          </div>
          <div className="bg-white p-1.5 rounded-lg shrink-0">
            <canvas ref={ref} className="size-14 sm:size-[68px] block" />
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: sub }}>
              Titular
            </p>
            <p className="text-base font-semibold truncate">{customerName}</p>
            {cardNumber && (
              <p className="text-[11px] font-mono mt-0.5 tracking-wider" style={{ color: sub }}>
                {cardNumber}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: sub }}>
              Pontos
            </p>
            <p className="text-3xl font-bold leading-none tabular-nums">{points.toLocaleString("pt-BR")}</p>
            <p className="text-[10px] mt-1 font-medium" style={{ color: sub }}>{tier}</p>
          </div>
        </div>
      </div>
    </div>
  );
}