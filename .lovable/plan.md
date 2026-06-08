## Sprint de Estabilização do Loopin

Sem novas funcionalidades. Foco em estabilidade, limpeza e MVP confiável.

### 1. Auditoria e limpeza
- Varrer `src/` listando: rotas, componentes, hooks, libs.
- Detectar imports quebrados (`tsc --noEmit` informalmente via build), arquivos órfãos, mocks não usados (`admin-mock.ts`, `mock-data.ts`, `pwa-mock.ts`).
- Remover providers/contextos duplicados se houver.
- Relatório de remoção no chat antes de apagar.

### 2. Autenticação (simplificar)
- Manter apenas `AuthProvider` em `src/lib/auth.tsx`.
- Fluxo único: `onAuthStateChange` → fetch role via `getAuthSnapshot` → redirect.
- Garantir: 1 listener, sem race conditions, sem loops, cache de snapshot mantido.
- Se usuário autenticado não tiver role na tabela `user_roles`, criar `ESTABLISHMENT` automaticamente (no server-fn `getAuthSnapshot`).
- Mensagens de erro claras (toast) em falhas Supabase.

### 3. Roles
- Apenas `SUPER_ADMIN` e `ESTABLISHMENT` (já está). Confirmar enum.
- Trigger `handle_new_user` já cria role default — manter.
- Fallback no server: se role ausente, insert ESTABLISHMENT.

### 4. Redirecionamento pós-login
- `/admin/login` e `/app/login` → após sucesso, redirect por role.
- Nunca ficar em `/login`. Validar `routeForRole`.

### 5. Página /debug/auth
- Nova rota temporária mostrando user_id, email, role, tenant, session status.
- Pública (não protegida), só leitura.

### 6. Módulos desabilitados (visual apenas)
- WhatsApp, Push, NFC, Geolocalização, Chatbot:
  - Manter rotas e UI.
  - Remover side effects: `useGeofenceWatcher`, `use-push` subscribe automático, service worker push handlers.
  - Mostrar banner "Em breve" nas páginas.

### 7. Estados vazios
- Dashboards (`admin.dashboard`, `app.dashboard`, clientes, categorias, fidelidade, premios, qr-codes) iniciam sem mock data.
- Usar `EmptyState` component com mensagens em PT-BR.
- Remover importações de `mock-data.ts` / `admin-mock.ts` / `pwa-mock.ts` da UI; apagar arquivos se não restar uso.

### 8. Performance
- Confirmar `defaultPreload: "intent"` (já está).
- Rotas pesadas via lazy automatic code-splitting (TanStack já faz). Verificar que componentes não estão exportados (quebra splitting).
- Memoizar listas pesadas onde fizer sentido.

### 9. Supabase
- Validar conexão na boot: `getAuthSnapshot` cobre. Toast em erro.
- Não engolir erros silenciosamente; trocar `throw new Error("Operação falhou")` genérico por mensagem com contexto curto onde apropriado para UX.

### 10. MVP garantido
Rotas que devem abrir sem erro:
- `/`, `/admin/login`, `/app/login`
- `/admin/dashboard`, `/admin/companies`, `/admin/plans`, `/admin/billing`, `/admin/settings`
- `/app/dashboard`, `/app/clientes`, `/app/categorias`, `/app/fidelidade`, `/app/premios`, `/app/qr-codes`, `/app/configuracoes`

### 11. Teste final
- Smoke test manual via preview: login admin, login estabelecimento, logout, refresh, navegação mobile/desktop.
- Corrigir o que quebrar.

### Detalhes técnicos
- Arquivos a remover (provisório, confirmar antes): `src/lib/admin-mock.ts`, `src/lib/mock-data.ts`, `src/lib/pwa-mock.ts`, `src/routes/login.tsx` (se duplicar `index.tsx`).
- Hooks a neutralizar: `src/lib/use-geofence.ts` (no-op), `src/lib/use-push.ts` (no auto-subscribe).
- Server: ajustar `getAuthSnapshot` para inserir role padrão se ausente.
- Nova rota: `src/routes/debug.auth.tsx`.

### Entregáveis
- Código limpo, sem imports quebrados.
- Auth previsível, redirecionamento correto.
- Dashboards vazios com EmptyState.
- Módulos pesados visuais-only.
- Página de debug de auth.
- Build passando.

### Fora do escopo
- Qualquer feature nova (push real, geofence real, whatsapp, NFC, chatbot).
- Mudança de design system.
- Novas tabelas/migrations exceto se o fallback de role exigir (não exige, é só server-side insert).
