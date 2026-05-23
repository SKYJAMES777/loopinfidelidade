import { QrCode } from "lucide-react";
import { Logo } from "./Logo";

export type WalletBrand = {
  name?: string;
  holder?: string;
  cashback?: string;
  points?: string;
  tier?: string;
  /** Emoji or single-letter mark shown in place of the merchant logo */
  emoji?: string;
  /** Tailwind gradient classes for the card surface */
  gradient?: string;
  /** When true, hides the Loopin mark (use merchant brand only) */
  hideLoopinMark?: boolean;
  className?: string;
};

export function WalletCard({
  name = "Loopin Premium",
  holder = "Alex Marcondes",
  cashback = "R$ 480,00",
  points = "2.480 pts",
  tier = "VIP",
  emoji,
  gradient = "from-accent-orange via-accent-orange/70 to-accent-blue/60",
  hideLoopinMark = false,
  className,
}: WalletBrand) {
  return (
    <div className={"relative aspect-[4/5] rounded-[32px] overflow-hidden p-7 shadow-2xl shadow-black/40 " + (className ?? "")}>
      <div className={"absolute inset-0 bg-gradient-to-br " + gradient} />
      <div className="absolute top-0 right-0 w-72 h-72 bg-white/30 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3" />

      <div className="relative h-full flex flex-col justify-between text-white">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] opacity-80 mb-1">Member Card</p>
            <h4 className="text-2xl font-bold leading-tight">{name}</h4>
          </div>
          {emoji ? (
            <div className="size-10 rounded-xl bg-white/20 backdrop-blur grid place-items-center text-xl">
              {emoji}
            </div>
          ) : (
            !hideLoopinMark && <Logo withWordmark={false} />
          )}
        </div>

        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-widest opacity-70">Saldo Cashback</p>
          <p className="text-4xl font-bold tracking-tighter">{cashback}</p>
          <p className="text-xs opacity-80">{points} • Nível {tier}</p>
        </div>

        <div className="flex items-end justify-between pt-5 border-t border-white/25">
          <div>
            <p className="text-[9px] uppercase tracking-widest opacity-70">Titular</p>
            <p className="text-sm font-semibold">{holder}</p>
          </div>
          <div className="size-12 bg-white rounded-xl p-1.5 grid place-items-center">
            <QrCode className="size-9 text-space-950" strokeWidth={1.5} />
          </div>
          {!hideLoopinMark && emoji && (
            <div className="absolute -bottom-1 right-14 opacity-50 scale-75 origin-bottom-right">
              <Logo withWordmark={false} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
