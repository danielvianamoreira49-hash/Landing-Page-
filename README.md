# FestDecor — Fest e Decor Viana’s – Empress

Aplicação responsiva para a FestDecor, com catálogo de produtos afiliados da Shopee e solicitação de orçamento para serviços próprios de decoração e pegue e monte em Tamoios, Cabo Frio/RJ.

## Stack

- React + TypeScript
- TanStack Start / Router / Query
- Vite + Nitro
- Tailwind CSS v4 + shadcn/ui
- Supabase Auth + PostgreSQL + RLS
- Drizzle migrations
- Vitest / Testing Library
- Bun

## Rodar localmente

Requer Node.js 22+ e Bun. O aplicativo usa Supabase diretamente; não depende de um broker OAuth ou construtor visual.

1. Crie ou selecione um projeto Supabase.
2. Copie .env.example para .env.local.
3. Preencha VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY.
4. Para aplicar migrations, configure também SUPABASE_DB_URL com a connection string do banco.
5. Nunca exponha SUPABASE_SERVICE_ROLE_KEY no navegador nem em variáveis VITE_*.

Comandos:

- bun install --frozen-lockfile
- bun run dev
- bun run format:check
- bun run lint
- bun run test
- bun run build
- bun start

O arquivo .env.local não deve ser versionado. Segredos ficam somente em variáveis de ambiente do servidor/host e no painel seguro do Supabase.

## Estrutura principal

- src/routes/index.tsx: catálogo público e apresentação da marca.
- src/routes/entrar.tsx: login e cadastro de cliente.
- src/routes/auth.callback.tsx: callback de confirmação e OAuth.
- src/routes/reset-password.tsx: redefinição de senha.
- src/routes/reservar.tsx: pedido de orçamento.
- src/routes/minha-conta.tsx: perfil e solicitações do cliente.
- src/routes/admin.tsx: painel administrativo.
- src/routes/privacidade.tsx e src/routes/termos.tsx: páginas legais e consentimento.
- src/lib/customer.ts: validação de dados, datas, telefone e autenticação.
- src/lib/bookings.ts: consultas de serviços e solicitações.
- drizzle/migrations: esquema base e regras de perfis, serviços, bloqueios e solicitações.

## Migração para Supabase independente

**Situação atual:** a organização Supabase Free já tem dois projetos ativos e não aceita um terceiro projeto gratuito. Não pause nem reutilize os outros projetos. A opção Pro na organização atual foi estimada em aproximadamente US$ 45/mês para três projetos ativos no compute Micro; requer aprovação de faturamento antes de continuar. Veja [roadmap.md](./roadmap.md).

A aplicação está preparada para conectar a um projeto Supabase independente. A infraestrutura anterior não é usada pelo novo código. Nenhum banco de produção foi alterado nem copiado automaticamente.

A migração do banco precisa ser feita em etapas porque a migration inicial cria o primeiro administrador. Consulte AUTH_PROVIDER_SETUP.md e BACKEND_AUDIT.md antes de apontar o domínio para o novo backend.

## Hospedagem

O projeto está configurado para TanStack Start + Nitro e pode ser hospedado em Vercel/Node. O arquivo vercel.json identifica o framework. Para Vercel, importe este repositório/branch, configure as variáveis de ambiente no painel e publique primeiro uma preview.

## Segurança e regras de negócio

- O catálogo Shopee é independente dos serviços próprios da FestDecor.
- Pedidos de orçamento começam pendentes e só a FestDecor pode confirmar.
- Não há checkout nem cobrança online nesta versão.
- RLS no banco é a autoridade final para dados de clientes e painel administrativo.
- Nenhum segredo, chave privada ou service_role pertence ao repositório.
