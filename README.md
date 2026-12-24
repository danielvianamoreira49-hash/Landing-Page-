# FestDecor — Fest e Decor Viana’s – Empress

Aplicação responsiva de catálogo e pedidos de orçamento para a FestDecor, em Tamoios,
Cabo Frio/RJ.

## Código atual

- React e TypeScript.
- TanStack Start, Router e Query.
- Vite, Nitro e Tailwind CSS.
- Supabase Auth, PostgreSQL e RLS (ainda usados pelo código).
- Drizzle, Vitest e Testing Library.
- Bun para instalação e scripts.

## Migração para Neon Free

A infraestrutura de prévia já foi provisionada na Neon:

- Projeto Free `FestDecor`, PostgreSQL 18, região AWS us-east-1.
- Branch isolada `festdecor-preview`.
- Neon Managed Better Auth ativo na prévia.
- Neon Data API ativa com autenticação Neon Auth.
- Magic Link ativo e origens de prévia autorizadas.
- Bucket `product-images` público para leitura.

A branch padrão do banco, chamada `production`, não foi alterada.

Um projeto Netlify Free separado, `festdecor-vianas`, também foi criado.
O projeto ainda não está vinculado ao repositório GitHub e não tem deploy.
A integração retornou HTTP 403 ao tentar gravar variáveis de ambiente.

**Atenção:** o código ainda usa Supabase. As tabelas de aplicação ainda não foram
criadas na Neon, e a migração de autenticação, banco, RLS e imagens não foi concluída.
O site publicado e os outros projetos Supabase permanecem intactos.

Consulte [NEON_MIGRATION.md](./NEON_MIGRATION.md) para o estado e as próximas etapas.

## Rodar o código atual

Requer Node.js 22+ e Bun. Até a migração terminar, este branch ainda usa
as variáveis de Supabase listadas em `.env.example`.

1. Copie `.env.example` para `.env.local`.
2. Configure apenas um ambiente de desenvolvimento autorizado.
3. Nunca exponha segredos em variáveis `VITE_*` ou no navegador.

Comandos:

- `bun install --frozen-lockfile`
- `bun run dev`
- `bun run format:check`
- `bun run lint`
- `bun run test`
- `bun run build`
- `bun start`

Não versione o arquivo `.env.local`.

## Rotas principais

- `src/routes/index.tsx`: catálogo e apresentação da marca.
- `src/routes/entrar.tsx`: acesso e cadastro de clientes.
- `src/routes/reservar.tsx`: solicitação de orçamento.
- `src/routes/minha-conta.tsx`: perfil e histórico.
- `src/routes/admin.tsx`: painel administrativo.
- `src/routes/privacidade.tsx` e `src/routes/termos.tsx`: páginas legais.

## Regras de negócio

- Pedidos começam pendentes e só a FestDecor pode confirmá-los.
- Não há checkout nem cobrança online.
- RLS deve controlar dados de clientes e ações administrativas.
- Não publique nem altere o domínio antes da migração e dos testes.
