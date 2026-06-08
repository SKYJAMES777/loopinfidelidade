import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/debug/auth")({
  ssr: false,
  head: () => ({ meta: [{ title: "Debug Auth — Loopin" }] }),
  component: DebugAuth,
});

function DebugAuth() {
  const { user, loading, initialized } = useAuth();
  const [sessionInfo, setSessionInfo] = useState<{
    hasSession: boolean;
    accessTokenPreview: string | null;
    expiresAt: string | null;
    supabaseUserId: string | null;
  } | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) {
        setSessionError(error.message);
        return;
      }
      const s = data.session;
      setSessionInfo({
        hasSession: !!s,
        accessTokenPreview: s?.access_token ? `${s.access_token.slice(0, 16)}…` : null,
        expiresAt: s?.expires_at ? new Date(s.expires_at * 1000).toISOString() : null,
        supabaseUserId: s?.user?.id ?? null,
      });
    });
    return () => { alive = false; };
  }, []);

  const row = (label: string, value: unknown) => (
    <div className="grid grid-cols-[180px_1fr] gap-4 py-2 border-b border-white/5 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="text-white font-mono break-all">
        {value === null || value === undefined || value === "" ? <em className="text-slate-600 not-italic">—</em> : String(value)}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-space-950 px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-white">Debug · Autenticação</h1>
        <p className="text-sm text-slate-400 mt-1">Página temporária para diagnóstico. Não compartilhar publicamente.</p>

        <section className="mt-8 p-6 rounded-2xl border border-white/10 bg-white/[0.03]">
          <h2 className="text-xs uppercase tracking-widest text-accent-orange font-bold mb-3">AuthProvider</h2>
          {row("initialized", initialized)}
          {row("loading", loading)}
          {row("user_id", user?.id)}
          {row("email", user?.email)}
          {row("name", user?.name)}
          {row("role", user?.role)}
          {row("tenant_id", user?.tenant)}
          {row("enabled", user?.enabled)}
        </section>

        <section className="mt-6 p-6 rounded-2xl border border-white/10 bg-white/[0.03]">
          <h2 className="text-xs uppercase tracking-widest text-accent-blue font-bold mb-3">Supabase Session</h2>
          {sessionError && <p className="text-sm text-red-400 mb-2">Erro: {sessionError}</p>}
          {row("session_status", sessionInfo ? (sessionInfo.hasSession ? "active" : "anonymous") : "loading…")}
          {row("supabase_user_id", sessionInfo?.supabaseUserId)}
          {row("access_token", sessionInfo?.accessTokenPreview)}
          {row("expires_at", sessionInfo?.expiresAt)}
        </section>
      </div>
    </div>
  );
}