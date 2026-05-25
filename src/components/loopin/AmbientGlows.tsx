import { memo } from "react";

export const AmbientGlows = memo(function AmbientGlows() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
      <div className="absolute top-[-15%] left-[-10%] w-[45%] h-[45%] bg-accent-blue/10 blur-[140px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-orange/[0.07] blur-[140px] rounded-full" />
      <div className="absolute top-[40%] right-[20%] w-[25%] h-[25%] bg-accent-neon/[0.05] blur-[120px] rounded-full" />
    </div>
  );
});
