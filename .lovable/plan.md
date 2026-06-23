# Loopin — Plano de Atualização Geral (MVP)

Objetivo: entregar um MVP estável, profissional e escalável, sem adicionar complexidade desnecessária. Tudo será feito em fases curtas, validando estabilidade antes de avançar.

---

## Princípios

- Preservar arquitetura atual (TanStack Start + Lovable Cloud + multi-tenant por `owner_id`).
- Desativar (não remover) módulos complexos: IA, Chatbot, NFC, Geolocalização, Push automático. Manter só shell visual.
- Nada de dados fictícios — dashboards começam zerados.
- Sem gateway de pagamento nesta fase (apenas UI + estado de assinatura no banco).
- WhatsApp via Evolution API permanece **pausado** conforme pedido anterior; entra apenas na Fase 5.

---

## Fase 1 — Estabilização da base (login, navegação, multi-tenant)

Itens 6, 7, 18, 22, 23 do brief.

1. Auditar e consertar fluxo de login:
   - `/admin/login` (Super Admin) e `/app/login` (Estabelecimento). Sem login para cliente final.
   - Garantir redirects corretos por role e contas desabilitadas.
2. Garantir RLS em todas as tabelas (`establishments`, `wallet_cards`, `point_transactions`, `qr_codes`, `profiles`, `user_roles`) com `owner_id = auth.uid()` ou função `is_establishment_owner`.
3. Rodar `supabase--linter` e corrigir GRANTs/policies faltando.
4. Remover/ocultar rotas de módulos desativados do Sidebar:
   - `app.chatbot`, `app.geocerca`, `app.push` → ocultar do menu, manter arquivos como stub "Em breve".
5. Limpar mocks que populam dashboards (`mock-data.ts`, `admin-mock.ts`) — substituir por consultas reais que retornam zero quando não há dados.

Critério de pronto: login estável nos dois painéis, navegação sem rotas quebradas, nenhuma fuga de dados entre tenants em testes manuais.

---

## Fase 2 — Planos, assinaturas e billing (sem gateway)

Itens 1, 2, 3, 4, 5.

1. Migração no banco:
   - Tabela `plans` (nome, limite_clientes, preço, ativo).
   - Tabela `subscriptions` (establishment_id, plan_id, status: `trial|active|past_due|canceled`, current_period_end, next_billing_at).
   - Tabela `invoices` (subscription_id, valor, status, método: `pix|card|boleto`, paid_at).
   - GRANTs + RLS por `owner_id`.
   - Seed dos 6 planos (200/500/1k/3k/5k/10k).
2. Página pública `/planos` moderna (Stripe-like).
3. Fluxo de auto-cadastro do estabelecimento:
   - `/app/signup` → escolha de plano → tela de checkout mock (PIX/cartão/boleto) → ativa assinatura → libera painel.
4. Tela `app.assinatura`: plano atual, status, próxima cobrança, histórico, mudar plano, cancelar, reativar.
5. Upgrade automático: server fn `checkPlanLimit` chamada ao criar cliente; ao bater limite, modal "Você atingiu o limite. Fazer upgrade?" — não bloqueia, apenas avisa e permite trocar plano.

Critério de pronto: criar conta nova, escolher plano, "pagar" (mock), entrar no painel já com assinatura ativa.

---

## Fase 3 — Núcleo operacional do estabelecimento

Itens 10, 11, 12, 13, 14, 15, 16, 20.

1. **CRM (`app.clientes`)** — campos completos (nome, telefone, WhatsApp, email, nascimento, categoria, pontos, cashback, data cadastro). Busca, filtros, export CSV/Excel.
2. **Fidelidade (`app.fidelidade`)** — regra de pontos e cashback (form simples salvo em `establishments.loyalty_config` JSON).
3. **Recompensas (`app.premios`)** — CRUD ilimitado (nome, descrição, imagem, pontos).
4. **QR Codes (`app.qr-codes`)**:
   - QR da Loja → link público `/c/$code` (cadastro do cliente, gera cartão).
   - QR do Cliente → impresso no cartão; estabelecimento escaneia para adicionar pontos.
5. **Scanner de câmera** — revisar `QrScannerModal`:
   - Pedir permissão; em negação mostrar "É necessário permitir acesso à câmera" + "Tentar novamente".
   - Suporte Android/iOS/Chrome/Safari (`getUserMedia` + fallback `BarcodeDetector`).
   - Após leitura: exibir nome, pontos, cashback, categoria + botão "Adicionar Pontos".
6. **Wallet/PWA do cliente final** — múltiplos cartões num só app; cada estabelecimento só vê o seu.
7. **Personalização do cartão** (`app.personalizar`) — logo, banner, nome, fundo, cores, slogan, com preview ao vivo.
8. **Dashboard do estabelecimento** — KPIs reais zerados: clientes cadastrados/ativos, pontos distribuídos, cashback, campanhas enviadas, conversões.

Critério de pronto: fluxo completo cliente escaneia QR da loja → cadastra → recebe cartão → estabelecimento escaneia QR do cliente → adiciona pontos → dashboard reflete.

---

## Fase 4 — Super Admin total

Itens 17, 21, 22.

1. `/admin/establishments`: lista com empresa, responsável, plano, clientes usados, status, cadastro.
2. Ações: criar, editar, bloquear, reativar, excluir, alterar plano/limite, resetar senha, trocar email, ver assinatura/pagamentos, suspender.
3. Personalização remota de qualquer estabelecimento (logo, banner, cores, slogan, pontos, cashback, categorias, recompensas).
4. Dashboard individual por estabelecimento (drilldown).
5. **"Entrar como estabelecimento"** — server fn que mina sessão temporária (impersonation via JWT custom claim ou troca de sessão admin); banner "Modo Administrador Ativo" + botão de retorno.
6. Dashboard Super Admin: estabelecimentos, assinaturas, MRR, ARR, crescimento, distribuição de planos. Zerado.

Critério de pronto: super admin opera tudo sem precisar de SQL.

---

## Fase 5 — WhatsApp simplificado (Evolution API)

Item 9. Retoma a etapa pausada.

1. Pedir secrets `EVOLUTION_API_URL` e `EVOLUTION_API_KEY`.
2. Tabelas: `whatsapp_instances`, `whatsapp_messages` (sem conversa/caixa).
3. Conectar instância via QR Code do Evolution.
4. Envio individual (botão no CRM), por categoria (pizza/café/academia/hambúrguer/estética), em massa.
5. Templates: boas-vindas, promoção, cashback, pontos, inativo, aniversário.
6. Histórico: data, cliente, mensagem, status. Sem chatbot/IA/caixa de conversa.

---

## Fase 6 — Polimento de interface

Item 19. Refinar tema (azul espacial, laranja vibrante, verde neon), espaçamento e componentes inspirados em Stripe/Shopify/Hubspot/Linear. Responsividade mobile rigorosa. Landing page revisada.

---

## Detalhes técnicos

- Server fns em `src/lib/*.functions.ts` com `requireSupabaseAuth`; admin via `supabaseAdmin` carregado dentro do handler.
- Migrations Supabase com `GRANT` + `RLS` + `policies` na mesma migration.
- `useServerFn` + TanStack Query nas leituras.
- Nada de localStorage para roles.
- Multi-tenant: toda query filtra por `establishment_id` via RLS, nunca via client.

---

## O que NÃO entra agora

- Gateway real de pagamento (Stripe/Paddle) — apenas UI mock.
- IA, Chatbot, NFC, Geolocalização, Push automático — desativados.
- App nativo — só PWA.

---

## Próximo passo

Aprovar este plano para começar pela **Fase 1 (estabilização)**. Cada fase será entregue e validada antes da próxima — assim evitamos regressões e mantemos o sistema sempre utilizável.