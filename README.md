# FestDecor — Fest e Decor Viana’s – Empress

Aplicação responsiva de catálogo e pedidos de orçamento para a FestDecor, em Tamoios, Cabo Frio/RJ.

## Stack

- React + TypeScript
- TanStack Start, Router e Query
- Vite + Netlify TanStack Start adapter
- Tailwind CSS
- Neon Managed Better Auth + Neon Data API + PostgreSQL + RLS
- Neon Object Storage para fotos do catálogo
- Vitest / Testing Library
- Bun

## Estado atual

A migração de código para Neon foi realizada na branch `festdecor-transfer`. O projeto Neon Free `FestDecor` tem uma branch isolada `festdecor-preview` com autenticação, Data API e tabelas da aplicação.

As tabelas de aplicação foram criadas na branch de prévia: catálogo, perfis, serviços, bloqueios, solicitações, histórico e papéis. As sete tabelas estão com RLS habilitada. A regra de reservas confirmadas sobrepostas é aplicada pelo banco.

O fluxo de autenticação do app usa Neon Managed Better Auth: e-mail/senha, magic link e recuperação por código de e-mail. SMS foi removido da migração. Google compartilhado serve apenas para testes; produção exige credenciais próprias. Hashes de senha de contas Supabase não são portáveis e nenhuma conta antiga foi importada.

O bucket `product-images` e uma função Neon para gerar URLs de upload/exclusão foram criados na branch de prévia. A função exige uma sessão de administrador e não expõe credenciais S3 ao navegador. O envio por navegador ainda precisa de teste real na prévia Netlify.

## Hospedagem

O projeto Netlify Free separado `festdecor-vianas` foi criado. O repositório ainda não está vinculado ao projeto e nenhum deploy foi iniciado. A configuração de build está versionada em `netlify.toml`; as URLs públicas do Neon são configuradas no contexto de build, sem segredos.

Para concluir a conexão, no painel Netlify abra **Project configuration → Build & deploy → Continuous deployment → Link repository** e selecione `danielvianamoreira49-hash/Landing-Page-`. Mantenha `main` como produção; a branch `festdecor-transfer` será usada em prévia/PR. Não publique em produção nesta fase.

## Banco e migrations

- SQL reproduzível Neon: `database/neon/0001_festdecor_schema.sql`.
- Migrations antigas de `drizzle/migrations` são Supabase-specific e devem ser tratadas apenas como histórico; não as aplique à Neon.
- `drizzle.config.ts` aponta para `NEON_DATABASE_URL` e um diretório separado para futuras migrations Neon.

## Primeiro acesso administrativo

O cadastro público cria somente clientes. Nenhum usuário foi promovido automaticamente a administrador. A responsável pela FestDecor deve criar a própria conta de cliente primeiro; depois a role `admin` será concedida manualmente à conta verificada. Não use o primeiro visitante como administrador.

Ainda não há produtos, serviços ou reservas copiados/seedados na Neon. O catálogo e agenda precisam ser cadastrados pela responsável no painel depois que a conta admin estiver pronta.

## Desenvolvimento

Requer Node.js 22+ e Bun.

1. Copie `.env.example` para `.env.local`.
2. Preencha os endpoints públicos Neon para o ambiente local.
3. Use `NEON_DATABASE_URL` somente para execução de migrations administrativas; nunca o exponha com prefixo `VITE_`.

Comandos:

- `bun install`
- `bun run dev`
- `bun run format:check`
- `bun run lint`
- `bun run test`
- `bun run build`

Não versione `.env.local`.

## Regras de negócio e segurança

- Pedidos de orçamento começam pendentes e só a FestDecor pode confirmar.
- Não há checkout nem cobrança online.
- Clientes consultam somente o próprio perfil e solicitações.
- Somente admin gerencia produtos, serviços, bloqueios e status.
- Datas bloqueadas e horários confirmados sobrepostos são recusados pelo banco.
- Nenhuma credencial privilegiada deve aparecer no frontend ou no GitHub.

## Validação

- CI #241: Prettier, ESLint, testes unitários e build de produção passaram (run `51694982920`).
- A validação ponta a ponta da autenticação, do fluxo de upload e do Deploy Preview Netlify ainda não foi realizada.
- O site originalmente publicado e os demais projetos Supabase permanecem intocados.
