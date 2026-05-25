import { memo } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

function KpiCardImpl({
  label, value, delta, deltaTone = "neon", icon: Icon, hint, delay = 0,
}: {
  label: string; value: string; delta?: string;
  deltaTone?: "neon" | "orange" | "blue" | "muted";
  icon?: LucideIcon; hint?: string; delay?: number;
}) {
  const tone = {
    neon: "text-accent-neon", orange: "text-accent-orange",
    blue: "text-accent-blue", muted: "text-slate-500",
  }[deltaTone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-medium">{label}</p>
        {Icon && (
          <div className="size-8 rounded-lg bg-white/5 grid place-items-center">
            <Icon className="size-4 text-slate-300" strokeWidth={1.75} />
          </div>
        )}
      </div>
      <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
      <div className="mt-3 flex items-center gap-2 text-[11px]">
        {delta && <span className={cn("font-semibold", tone)}>{delta}</span>}
        {hint && <span className="text-slate-500">{hint}</span>}
      </div>
    </motion.div>
  );
}

export const KpiCard = memo(KpiCardImpl);
