# FestDecor — Fest e Decor Viana’s – Empress

Aplicação responsiva para a FestDecor, com catálogo de produtos afiliados da Shopee e solicitação de orçamento para serviços próprios de decoração e pegue e monte em Tamoios, Cabo Frio/RJ.

## Stack

- React + TypeScript
- TanStack Start / Router / Query
- Tailwind CSS v4 + shadcn/ui
- Supabase Auth + PostgreSQL + RLS
- Drizzle migrations
- Vitest / Testing Library
- Bun

## Rodar localmente

Requer Node.js 22+ e Bun. Use `VITE_AUTH_MODE=lovable` para a hospedagem Lovable ou `VITE_AUTH_MODE=supabase` quando os provedores nativos do seu projeto Supabase estiverem configurados.

```bash
bun install --frozen-lockfile
cp .env.example .env.local
# Preencha somente a URL do Supabase e a chave publishable (pública).
bun run dev
```

Comandos de qualidade:

```bash
bun run format:check
bun run lint
bun run test
bun run build
```

O arquivo `.env.local` não deve ser versionado. A chave `service_role` ou qualquer chave secreta nunca pode ser colocada em `VITE_*` ou código de browser.

## Estrutura atual

- `src/routes/index.tsx`: catálogo público e apresentação da marca.
- `src/routes/entrar.tsx`: login/cadastro de cliente.
- `src/routes/auth.callback.tsx`: callback de confirmação e OAuth.
- `src/routes/reset-password.tsx`: redefinição de senha.
- `src/routes/reservar.tsx`: pedido de orçamento.
- `src/routes/minha-conta.tsx`: perfil e solicitações do cliente.
- `src/routes/admin.tsx`: painel administrativo do catálogo.
- `src/routes/admin-agenda.tsx`: agenda, pedidos, serviços e bloqueios de datas.
- `src/routes/privacidade.tsx` e `src/routes/termos.tsx`: páginas legais e consentimento.
- `src/lib/customer.ts`: validação de dados, datas, telefone e autenticação.
- `src/lib/bookings.ts`: consultas de serviços e solicitações.
- `drizzle/migrations`: esquema base e regras de perfis, serviços, bloqueios e solicitações.

## Estado de implementação

O projeto foi transferido do Lovable para este repositório de trabalho na branch `festdecor-transfer`. A cópia inclui a base visual, autenticação de clientes, formulários de orçamento, painel de agenda/serviços, páginas legais e migrations do backend. O estado da auditoria está em [BACKEND_AUDIT.md](./BACKEND_AUDIT.md).

Ainda não tratar como produção até confirmar que as migrations estão aplicadas no backend correto, que todos os provedores de autenticação estão configurados e testados, que o painel administrativo de agenda foi testado com dados reais e que o pipeline de qualidade passa.

Veja [AUTH_PROVIDER_SETUP.md](./AUTH_PROVIDER_SETUP.md) para as etapas de Google, Apple, SMS, e-mail e URLs de callback.

## Segurança e regras de negócio

- O catálogo Shopee é independente dos serviços próprios da FestDecor.
- Pedidos de orçamento começam pendentes e só a FestDecor pode confirmar.
- Não há checkout nem cobrança online nesta versão.
- RLS no banco é a autoridade final para dados de clientes e painel administrativo.
- Nenhum segredo, chave privada ou `service_role` pertence ao repositório.
