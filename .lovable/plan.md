# Corrigir QR Codes e cadastro do cliente

## Diagnóstico

A rota `src/routes/app.qr-codes.tsx` é hoje **puro mockup**:

- O "QR da loja" é apenas um ícone `<QrCode />` do lucide — não há QR real, nem URL real (texto fixo `loopin.app/c/cafe-estelar`).
- O botão **"Abrir leitor"** não tem `onClick` — por isso a câmera nunca abre.
- A rota pública `src/routes/card/$id.tsx` é estática: mostra "0 pontos / R$ 0,00 / 0 visitas" e **não cadastra o cliente** nem consulta o banco.
- Não existe nenhuma página de cadastro do cliente acionada pelo QR da loja.

Resultado: o estabelecimento não consegue exibir um QR útil, o leitor não abre a câmera, e o cliente que escaneia o QR cai numa landing estática sem se cadastrar.

## Escopo do plano (apenas estabilizar essa rota)

1. **QR da loja (gerar de verdade)**
   - Carregar o `establishment` do usuário logado via server function (`requireSupabaseAuth` + tabela `establishments` por `owner_id`).
   - Garantir um registro em `qr_codes` do tipo `STORE` (criar se não existir) e usar `code` como slug.
   - Construir a URL pública: `https://loopinfidelidade.lovable.app/c/{code}`.
   - Renderizar o QR usando a lib `qrcode` (canvas) — adicionar dependência.
   - Implementar **Baixar** (download do PNG do canvas) e **Compartilhar** (`navigator.share` com fallback de copiar link).

2. **Leitor de QR (abrir câmera de verdade)**
   - Adicionar `@zxing/browser` (funciona em iOS/Android/desktop, sem depender de Web NFC).
   - Criar componente `QrScannerModal`:
     - Botão "Abrir leitor" abre modal com `<video>` e inicia `BrowserMultiFormatReader.decodeFromVideoDevice`.
     - Pedir permissão de câmera; mostrar erro amigável se negada.
     - Ao ler um QR válido de cliente (`/card/{code}`), parar a câmera, fechar o modal e navegar para a página do cartão (ou abrir modal de adicionar pontos — manter simples: apenas navegar).
     - Encerrar o stream ao fechar o modal para liberar a câmera.

3. **Nova rota pública `/c/$code` — cadastro do cliente**
   - Criar `src/routes/c.$code.tsx` (rota pública, sem auth, SSR ok).
   - Server function pública (admin client) `enrollByStoreCode({ code, name, phone })`:
     - Resolve `establishment_id` pelo `qr_codes.code` (type=STORE, enabled=true).
     - Cria/recupera `wallet_cards` por telefone dentro do estabelecimento.
     - Gera `qr_codes` tipo CUSTOMER vinculado ao card e devolve `card_id`.
   - UI: formulário simples (nome + telefone) → ao enviar, redireciona para `/card/{card_id}`.
   - Se já houver um `card_id` salvo em `localStorage` para esse code, pular o formulário e ir direto para `/card/{card_id}`.

4. **`/card/$id` (mínimo necessário para o cliente ver o cartão)**
   - Trocar dados zerados por leitura real via server fn pública: `getCardSnapshot({ id })` retornando `points`, `cashback`, `visits`, nome do estabelecimento e `customer_qr_code`.
   - Renderizar o QR do cliente (mesma lib `qrcode`) no lugar do ícone estático — esse é o QR que o caixa lê para somar pontos.
   - Manter botões secundários (Wallet/PWA/Prêmios/Histórico) como UI somente (fora de escopo desta correção).

## Detalhes técnicos

- Dependências novas: `qrcode`, `@zxing/browser` (instalar via `bun add`).
- Server fns ficam em `src/lib/qr.functions.ts` (autenticada: `getOrCreateStoreQr`) e em `src/lib/enrollment.functions.ts` (públicas: `enrollByStoreCode`, `getCardSnapshot`) — usando `supabaseAdmin` importado dentro do handler.
- Validação com `zod` no `.inputValidator()`.
- Logs `console.error` no servidor e mensagens genéricas para o cliente (mantém padrão atual do projeto).
- Leitor: `BrowserMultiFormatReader` com `facingMode: "environment"`; cleanup em `useEffect` return.
- Sem alterações de schema/migrations — as tabelas `qr_codes`, `wallet_cards`, `establishments` já existem.

## Fora de escopo

- NFC, Apple/Google Wallet real, PWA install, histórico/prêmios funcionais.
- Adicionar pontos pelo leitor (apenas leitura e navegação para o cartão).
- Mudanças de design system.

## Arquivos afetados

- editar: `src/routes/app.qr-codes.tsx`, `src/routes/card.$id.tsx`, `package.json`
- criar: `src/routes/c.$code.tsx`, `src/components/loopin/QrScannerModal.tsx`, `src/lib/qr.functions.ts`, `src/lib/enrollment.functions.ts`
