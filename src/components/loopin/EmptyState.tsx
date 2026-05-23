import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-12 text-center">
      <div className="size-12 rounded-2xl bg-white/5 grid place-items-center mx-auto mb-4">
        <Icon className="size-5 text-slate-400" />
      </div>
      <h3 className="text-white font-semibold">{title}</h3>
      <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">{description}</p>
    </div>
  );
}
