# FestDecor — Fest e Decor Viana’s – Empress

Aplicação responsiva para a FestDecor, com catálogo de produtos afiliados da Shopee e solicitação de orçamento para serviços de decoração e pegue e monte em Tamoios, Cabo Frio/RJ.

## Stack atual do código

- React + TypeScript
- TanStack Start / Router / Query
- Vite + Nitro
- Tailwind CSS v4 + shadcn/ui
- Supabase Auth + PostgreSQL + RLS (implementação atual da branch)
- Drizzle migrations
- Vitest / Testing Library
- Bun

## Estado da migração para Neon Free

A infraestrutura de prévia já foi provisionada na Neon:
- Projeto Free `FestDecor`, PostgreSQL 18, AWS us-east-1.
- Branch isolada `festdecor-preview`.
- Neon Managed Better Auth e Data API ativos na branch de prévia.
- Magic Link habilitado e domínios de prévia/localhost autorizados.
- Bucket `product-images` público para leitura, criado na branch de prévia.
- A branch padrão `production` do banco não foi modificada.

Um site Netlify Free separado, `festdecor-vianas`, também foi criado. O repositório GitHub ainda não está vinculado, não há variáveis de ambiente gravadas (a operação retornou HTTP 403) e nenhum deploy foi iniciado.

**Importante:** o código deste branch ainda usa Supabase. O banco de aplicação Neon ainda não recebeu as tabelas do catálogo, perfis, serviços, agenda ou solicitações. A migração de código, SQL/RLS, imagens e testes precisa acontecer antes de qualquer uso real. O site atualmente publicado e os outros projetos Supabase permanecem intocados.

O plano detalhado e o estado das pendências estão em [NEON_MIGRATION.md](./NEON_MIGRATION.md).

## Rodar o código no estado atual

Requer Node.js 22+ e Bun. Até a migração de código terminar, o checkout desta branch ainda requer as variáveis Supabase indicadas em `.env.example`.

1. Copie `.env.example` para `.env.local`.
2. Configure apenas variáveis de um ambiente Supabase de desenvolvimento que você tenha permissão para usar.
3. Nunca exponha chaves secretas em `VITE_*`, no navegador ou em commits.

Comandos:
- `bun install --frozen-lockfile`
- `bun run dev`
- `bun run format:check`
- `bun run lint`
- `bun run test`
- `bun run build`
- `bun start`

O arquivo `.env.local` não deve ser versionado.

## Estrutura principal

- `src/routes/index.tsx`: catálogo público e apresentação da marca.
- `src/routes/entrar.tsx`: login e cadastro de cliente.
- `src/routes/auth.callback.tsx`: callback de confirmação e OAuth.
- `src/routes/reset-password.tsx`: redefinição de senha.
- `src/routes/reservar.tsx`: pedido de orçamento.
- `src/routes/minha-conta.tsx`: perfil e solicitações do cliente.
- `src/routes/admin.tsx`: painel administrativo.
- `src/routes/privacidade.tsx` e `src/routes/termos.tsx`: páginas legais e consentimento.
- `src/lib/customer.ts`: validação de dados, datas, telefone e autenticação.
- `src/lib/bookings.ts`: consultas de serviços e solicitações.
- `drizzle/migrations`: esquema e regras de perfis, serviços, bloqueios e solicitações; ainda precisam de adaptação para Neon.

## Segurança e regras de negócio

- O catálogo Shopee é independente dos serviços próprios da FestDecor.
- Pedidos de orçamento começam pendentes e só a FestDecor pode confirmar.
- Não há checkout nem cobrança online nesta versão.
- RLS no banco é a autoridade final para dados de clientes e painel administrativo.
- Nenhum segredo, chave privada ou connection string privilegiada pertence ao repositório.
- Não publique nem altere domínio antes de migrar e testar todo o backend.
