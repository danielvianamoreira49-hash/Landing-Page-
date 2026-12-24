# Plano de migração para Neon — FestDecor

Atualizado em 24/12/2026. Este documento é um plano de execução; não afirma que o banco Neon já foi criado nem que a aplicação já está migrada.

## Objetivo

Trocar o backend Supabase por Neon Free sem alterar o site que está publicado. Toda a validação deverá ocorrer nesta branch e numa implantação de preview. Não reutilizar nem pausar os outros projetos Supabase.

## Arquitetura alvo (custo zero dentro das cotas)

- PostgreSQL: Neon Free.
- Autenticação: Neon Managed Better Auth.
- API de dados: Neon Data API, compatível com PostgREST.
- Cliente: `@neon/neon-js/supabase`, mantendo a maior parte das chamadas atuais de `auth` e `from()`.
- Arquivos: Neon Object Storage, via S3 SDK no servidor.
- Hospedagem comercial: Netlify Free, respeitando o teto mensal e sem ativar add-ons pagos.

Cotas Free publicadas pela Neon: 100 CU-horas por projeto/mês, 1 GB de PostgreSQL, 5 GB de transferência pública, 5 GB de Object Storage e até 60 mil usuários ativos mensais no Managed Better Auth. Ao atingir as cotas, serviços podem ser suspensos ou limitados até a renovação; isso não equivale a hospedagem com disponibilidade garantida. Verifique o uso no painel e não altere para plano pago.

## Provisionamento Neon — ainda pendente

1. Criar um projeto Neon Free numa região AWS que suporte Object Storage, preferencialmente us-east-1 (N. Virginia) ou us-east-2 (Ohio), PostgreSQL 18 ou anterior.
2. Em Postgres > Data API, ativar o Data API e selecionar Neon Managed Better Auth.
3. Confirmar no painel que o Data API e Managed Better Auth estão ativos para o branch e banco corretos.
4. Copiar somente o endereço HTTPS base do banco (host + nome do banco), sem usuário, senha, parâmetros ou connection string Postgres. O SDK deriva Auth e Data API a partir dele.
5. Não inserir credenciais no GitHub, em issues, nos arquivos versionados ou no frontend.

## Alterações necessárias no código

### Cliente e autenticação

- Instalar `@neon/neon-js` e usar `createClient` de `@neon/neon-js/supabase`.
- Variável pública Vite: `VITE_NEON_URL` (URL HTTPS base da Neon, não a connection string Postgres).
- Remover `@supabase/supabase-js` somente depois da substituição dos usos e dos tipos.
- Manter e testar e-mail/senha, OAuth, sessão, sair e recuperação de acesso usando o adaptador de compatibilidade.
- Remover o fluxo SMS; a migração oficial não suporta autenticação por telefone.
- Rever confirmação de e-mail e recuperação de senha: o comportamento de verificação difere do Supabase.
- Contas e hashes de senha existentes não são portáveis. Este backend é novo; usuários precisarão criar contas novas.

### Banco, RLS e função administrativa

- Neon Managed Better Auth mantém usuários em `neon_auth.user`; não existe `auth.users` como no Supabase.
- Neon Data API instala/configura `pg_session_jwt`; políticas RLS devem usar `auth.uid()` (UUID) ou `auth.user_id()` (texto) conforme o tipo da coluna.
- Preservar papéis `anon` e `authenticated`, grants mínimos e RLS para cada tabela.
- Revisar qualquer FK, trigger ou função que faça referência a `auth.users`, `auth.uid()` ou `auth.role()`.
- Não manter o mecanismo atual que promove automaticamente o primeiro usuário público a administrador: ele permitiria que um visitante que se cadastrasse primeiro assumisse o painel. Criar a conta da responsável como cliente e atribuir o papel admin manualmente no banco, com verificação do ID/e-mail antes de abrir o cadastro público.
- Preservar as regras de solicitação pendente, histórico de status, bloqueios de datas, limite de solicitações e exclusão de horários confirmados sobrepostos.

### Fotos do catálogo

- Substituir `supabase.storage` por Neon Object Storage via endpoint S3 e AWS SDK somente no servidor.
- Criar bucket `product-images` com leitura pública apenas se as imagens forem públicas; uploads e exclusões precisam passar por endpoint autenticado e autorização de administrador.
- Não enviar Access Key/Secret Key ao browser. Gerar URL pública ou URL pré-assinada curta apenas depois de validar a sessão e o objeto.
- Guardar o object key na tabela de produtos. Não registrar segredo nem URL assinada permanente no banco.

## Ordem segura de execução

1. Conectar a integração Neon e verificar a conta/projeto Free.
2. Provisionar o banco, Data API, Managed Better Auth e bucket S3.
3. Converter as migrations; remover referências a `auth.users` e revisar grants/RLS.
4. Aplicar o esquema num banco vazio e conferir as tabelas, índices, constraints e funções.
5. Migrar o cliente e a autenticação; remover SMS; substituir Storage.
6. Atualizar os testes para autenticação, perfis, papéis, catálogo, uploads, agenda e reservas.
7. Executar format, lint, testes e build no GitHub Actions.
8. Conectar o repo à hospedagem somente em preview, configurar as variáveis no painel seguro e testar todos os fluxos.
9. Fazer revisão de segurança: usuário A não lê dados do usuário B; cliente não altera catálogo/agenda; administrador não pode ser obtido pelo cadastro público; horários bloqueados ou sobrepostos são recusados pelo banco.
10. Só depois de validar a preview e ter aprovação da responsável pelo negócio, decidir a substituição do site atual. Não alterar domínio ou produção antes disso.

## Limites conhecidos / não declarar como concluído

- A integração Neon ainda não está conectada nesta conversa; projeto, Data API, Better Auth e bucket ainda não foram verificados.
- A integração Netlify ainda não está disponível nesta conversa; a conta não foi vinculada ao repositório e nenhum deploy foi iniciado.
- O código da branch `festdecor-transfer` ainda usa Supabase até que as alterações acima sejam feitas e os testes passem.
- O site publicado e os projetos Supabase existentes permanecem intocados.

## Referências oficiais

- Migração Supabase → Neon: https://neon.com/docs/auth/migrate/from-supabase
- Neon Managed Better Auth e Data API SDK: https://neon.com/docs/reference/javascript-sdk
- Data API e RLS: https://neon.com/docs/data-api/get-started
- JWT/RLS no Postgres: https://neon.com/docs/extensions/pg_session_jwt
- Neon Object Storage: https://neon.com/docs/storage/overview
- Autorização de arquivos: https://neon.com/docs/storage/user-files
- Cotas e planos Neon: https://neon.com/docs/introduction/plans
