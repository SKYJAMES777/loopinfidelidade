import { cn } from "@/lib/utils";

export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative size-8 rounded-lg bg-gradient-brand shadow-glow-orange grid place-items-center">
        <div className="size-3 rounded-full border-2 border-white/90" />
      </div>
      {withWordmark && (
        <span className="text-xl font-bold tracking-tight text-white">Loopin</span>
      )}
    </div>
  );
}
