## Diagnóstico
- O login do admin está funcionando no backend: há registros recentes de autenticação com status 200 para `alexanderaraldi@gmail.com`.
- O usuário existe como `SUPER_ADMIN` e o perfil está ativo.
- As regras de acesso das tabelas `user_roles` e `profiles` permitem que o próprio admin leia seu papel.
- Então o problema não parece ser senha, conta ou backend indisponível.
- O mais provável é um problema no fluxo do cliente após o login: hidratação do usuário, guarda da rota `/admin`, ou redirecionamento entre `/admin/login`, `/admin` e `/app`.

## Plano
1. Ajustar o fluxo de autenticação para o admin esperar a hidratação completa antes de redirecionar.
2. Refatorar a leitura do usuário autenticado para evitar corrida entre `getSession`, `onAuthStateChange` e consultas de perfil/papel.
3. Endurecer a guarda da rota `/admin` para só decidir destino quando o estado estiver realmente resolvido.
4. Revisar o `admin.login.tsx` para garantir que, após login bem-sucedido, o redirecionamento vá direto ao painel correto sem depender de estado intermediário frágil.
5. Validar o caminho completo: login admin -> `/admin` -> carregamento do dashboard -> acesso à listagem de estabelecimentos.
6. Aplicar uma pequena otimização no auth para reduzir a lentidão percebida no pós-login, minimizando chamadas duplicadas de perfil/papel.

## Detalhes técnicos
- Arquivos principais a ajustar:
  - `src/lib/auth.tsx`
  - `src/routes/admin.login.tsx`
  - `src/routes/admin.tsx`
- Se necessário, também reviso:
  - `src/routes/app.tsx`
  - `src/routes/__root.tsx`
- Não pretendo mexer no banco agora, porque os dados e permissões do admin já estão corretos.

## Resultado esperado
- Após logar como admin, você entra direto no painel de Super Admin.
- Sem toast de sucesso seguido de tela parada ou redirecionamento errado.
- Acesso mais rápido e previsível no primeiro carregamento após login.