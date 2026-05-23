# Autenticação real com senha para Loopin

Hoje o login é apenas mock — qualquer senha digitada entra. Vamos trocar por autenticação real, com senha obrigatória, usando o **Lovable Cloud** (banco + auth gerenciado).

## O que será feito

### 1. Ativar Lovable Cloud
- Provisiona backend integrado (auth + banco) sem você precisar criar contas externas.

### 2. Criar contas iniciais com senha
- **Super Admin** — `admin@loopin.com` / senha definida no primeiro acesso (você define ao "registrar" pela primeira vez na tela `/admin/login`).
- **Estabelecimento (cliente)** — `pizza@test.com` / senha definida ao registrar em `/app/login`.
- Cada conta recebe seu papel (`SUPER_ADMIN` ou `ESTABLISHMENT`) gravado numa tabela segura `user_roles` (separada do perfil, com policy via função `has_role` — padrão recomendado para evitar escalonamento de privilégio).

### 3. Refatorar `src/lib/auth.tsx`
- Remover `MOCK_USERS` e `localStorage` manual.
- Usar `supabase.auth.signInWithPassword`, `signUp`, `signOut`, `onAuthStateChange` + `getSession`.
- Buscar role do usuário logado da tabela `user_roles`.
- Manter a mesma API (`useAuth()`, `user`, `login`, `logout`) para não quebrar telas existentes — só adicionando `signUp` e validação de senha.

### 4. Atualizar telas de login
- **`/admin/login`** e **`/app/login`**:
  - Campo senha passa a ser obrigatório e validado (mín. 8 caracteres) com `zod`.
  - Modo "Entrar" e "Criar conta" funcionais (signup cria usuário + atribui role).
  - Mensagens de erro reais ("senha incorreta", "e-mail já cadastrado", etc.).
  - Remover valores padrão hardcoded (`defaultValue="demo1234"` e `value="admin@loopin.com"`).
- Adicionar link "Esqueci minha senha" → página `/reset-password` (pública) que recebe o token de recuperação e permite definir nova senha.

### 5. Proteção de rotas
- `admin.tsx` e `app.tsx` continuam fazendo redirect, mas agora baseado em sessão real (`supabase.auth.getSession`) + role lida do banco.
- Enquanto sessão carrega, exibir o estado "Verificando sessão…" já existente.

### 6. PWA cliente final
- Continua **sem login** (acesso público por QR code) — nenhuma alteração.

## Detalhes técnicos

**Tabelas (migration):**
```sql
create type public.app_role as enum ('SUPER_ADMIN', 'ESTABLISHMENT');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  tenant text,
  created_at timestamptz default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);

-- has_role() security definer + RLS policies em profiles/user_roles
-- trigger on auth.users → cria profile automaticamente
```

**Validação (zod):**
```ts
const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
});
```

**Fluxo de signup do primeiro admin:**
- Como signup público de admin é risco, a tela `/admin/login` só permite "Entrar". O primeiro admin é criado via signup pontual que, no `handler`, valida que o e-mail seja `admin@loopin.com` e atribui role `SUPER_ADMIN`. Para estabelecimentos, o signup em `/app/login` cria role `ESTABLISHMENT`.

## Arquivos afetados
- novo: `supabase/migrations/<timestamp>_auth_roles.sql`
- novo: `src/routes/reset-password.tsx`
- editado: `src/lib/auth.tsx` (refatoração completa)
- editado: `src/routes/admin.login.tsx`, `src/routes/app.login.tsx` (senha obrigatória + signup + reset)
- editado: `src/routes/admin.tsx`, `src/routes/app.tsx` (gate baseado em sessão real)

## Resultado
- Ninguém entra sem senha correta.
- Você cria sua senha de Super Admin no primeiro acesso.
- Cada estabelecimento cria sua própria senha ao se cadastrar.
- Sessões persistem com segurança (cookies httpOnly do Supabase), com logout real.
