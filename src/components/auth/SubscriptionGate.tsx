import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRouterState } from "@tanstack/react-router";
import { getMySubscriptionStatus, BLOCKED_ACCESS_STATUSES } from "@/lib/billing.functions";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

// Rotas que permanecem acessíveis mesmo com assinatura bloqueada,
// para que o estabelecimento consiga regularizar o plano.
const ALLOW_WHEN_BLOCKED = ["/app/assinatura", "/app/checkout", "/app/configuracoes"];

export function SubscriptionGate({ children }: { children: React.ReactNode }) {
  const fetchStatus = useServerFn(getMySubscriptionStatus);
  const { signOut } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data, isLoading } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: () => fetchStatus(),
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-space-950 text-slate-300 text-sm">
        Verificando assinatura...
      </div>
    );
  }

  const status = data?.status ?? null;
  const blocked = status !== null && BLOCKED_ACCESS_STATUSES.includes(status);
  const onAllowedRoute = ALLOW_WHEN_BLOCKED.some((p) => pathname.startsWith(p));

  if (!blocked || onAllowedRoute) return <>{children}</>;

  return (
    <div className="min-h-screen grid place-items-center px-6 bg-space-950 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="max-w-md w-full text-center space-y-6 rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-md shadow-2xl relative z-10">
        <div className="mx-auto w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
          </svg>
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-white">Sua conta está temporariamente bloqueada.</h1>
          <p className="text-sm text-slate-300">
            Entre em contato com o suporte da Loopin para regularizar o acesso.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button 
            variant="outline" 
            className="flex-1 border-white/10 text-white hover:bg-white/10" 
            onClick={() => void signOut()}
          >
            Voltar para login
          </Button>
          <Button 
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => window.open("https://wa.me/5511999999999", "_blank")}
          >
            Falar com suporte
          </Button>
        </div>
      </div>
    </div>
  );
}