import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useRouterState } from "@tanstack/react-router";
import { getMySubscriptionStatus, BLOCKED_ACCESS_STATUSES } from "@/lib/billing.functions";
import { Button } from "@/components/ui/button";

// Rotas que permanecem acessíveis mesmo com assinatura bloqueada,
// para que o estabelecimento consiga regularizar o plano.
const ALLOW_WHEN_BLOCKED = ["/app/assinatura", "/app/checkout", "/app/configuracoes"];

export function SubscriptionGate({ children }: { children: React.ReactNode }) {
  const fetchStatus = useServerFn(getMySubscriptionStatus);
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
    <div className="min-h-screen grid place-items-center px-6 bg-space-950">
      <div className="max-w-md w-full text-center space-y-4 rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur">
        <h1 className="text-xl font-semibold text-white">Sua assinatura não está ativa.</h1>
        <p className="text-sm text-slate-300">
          Regularize seu plano para continuar utilizando o Loopin.
        </p>
        <div className="pt-2">
          <Button asChild>
            <Link to="/app/assinatura">Gerenciar assinatura</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}