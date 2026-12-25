# FestDecor — estado da migração para Neon Free

Atualizado em 24/12/2026. A branch de trabalho do repositório é `festdecor-transfer`; a PR #1 continua em rascunho, sem merge.

## Infraestrutura Neon provisionada

- Projeto Free `FestDecor`, PostgreSQL 18, região AWS us-east-1.
- Branch isolada `festdecor-preview`; a branch padrão `production` não foi alterada.
- Neon Managed Better Auth ativo com e-mail/senha e Magic Link.
- Data API ativa com Neon Auth.
- Domínios confiáveis configurados para o domínio do site, branch preview, Deploy Preview #1 e localhost.
- Bucket público `product-images`; bucket privado preexistente `uploads` preservado.
- Função Neon `festdecorimages` com deployment #4 concluído e variável de configuração `NEON_DATA_API_URL`.

## Esquema da aplicação

Tabelas criadas na branch de prévia: `user_roles`, `profiles`, `products`, `services`, `date_blocks`, `booking_requests` e `booking_status_history`. Todas têm RLS habilitada. Políticas de cliente/admin, índices, funções, triggers e constraint para impedir sobreposição de reservas confirmadas foram criados.

SQL reproduzível: `database/neon/0001_festdecor_schema.sql`.

Concessão do primeiro administrador: `database/neon/0002_grant_initial_admin_TEMPLATE.sql`. É somente um modelo; só deve ser executado após a responsável criar e verificar a própria conta e depois de substituir o placeholder pelo e-mail correto.

Na última verificação, a branch de prévia tinha 0 papéis admin, 0 produtos, 0 serviços e 0 reservas. Nenhum usuário ou dado da origem foi migrado.

## Código migrado

- Cliente `@neon/neon-js/supabase` para compatibilidade de Auth e consultas PostgREST.
- Neon Managed Better Auth para e-mail/senha, Magic Link e recuperação por código de e-mail.
- SMS removido do fluxo do site porque não é necessário para esta migração e exigiria configuração de webhook/provedor.
- Cliente de autenticação direto usa cookies com `credentials: include` para sessões entre Netlify e Neon.
- O JWT para chamadas externas é lido de `getSession().data.session.token`.
- Perfil do cliente criado sob RLS quando necessário.
- Upload/exclusão de fotos usa função Neon server-side e URL assinada; a credencial S3 não vai para o browser.
- A edição e exclusão de produto preservam a integridade da imagem se a gravação no banco falhar.
- A rota administrativa apenas permite login; o papel admin é concedido manualmente e nunca ao primeiro visitante.
- Arquivos de integração Supabase não utilizados foram removidos.

## Autenticação: estado da prévia

- E-mail/senha habilitado; cadastro público permitido.
- Magic Link habilitado, validade 10 minutos.
- Google usa credencial compartilhada Neon, somente para desenvolvimento/pré-produção.
- SMTP compartilhado Neon permanece para testes, não para produção.
- Verificação obrigatória de e-mail está desativada na branch preview; precisa ser habilitada e testada com SMTP próprio antes do lançamento.

## Netlify

- Projeto separado Netlify Free `festdecor-vianas` criado.
- SSO da equipe aplicado somente a contextos não-prod.
- Adapter oficial TanStack Start para Netlify adicionado ao Vite.
- `netlify.toml` define o build, diretório publicado e endpoints públicos Neon.
- O repositório GitHub ainda não está vinculado ao projeto Netlify; não há deploys.
- A integração Netlify não oferece operação de conexão Git; o vínculo precisa ser feito no painel.
- A produção permanece separada e não foi publicada.

## Validação de código

O CI #249 (`51695246827`) passou em Prettier, ESLint, testes unitários e build de produção. Isso valida compilação e testes automatizados, mas não substitui o teste ponta a ponta no navegador.

## Pendências antes de produção

1. Vincular o Netlify `festdecor-vianas` ao repositório `danielvianamoreira49-hash/Landing-Page-`. Manter `main` como produção e usar a branch/PR `festdecor-transfer` apenas para preview.
2. Gerar Deploy Preview e testar navegação, sessão, CORS e todas as rotas.
3. Testar cadastro, login, Magic Link e recuperação por OTP com uma conta de teste real.
4. A responsável deve criar e verificar sua conta; depois conceder `admin` manualmente com o modelo SQL.
5. Cadastrar ou importar os produtos, kits e serviços reais. Nenhum dado foi inventado ou semeado.
6. Testar upload e exclusão de foto, duas contas diferentes, solicitações, bloqueios de data e conflito de horários.
7. Configurar SMTP próprio, Google OAuth próprio e verificação de e-mail.
8. Somente após aprovação decidir sobre merge e migração de domínio/produção.

## Limites e proteção

Plano permanece Neon Free e Netlify Free; nenhum upgrade/add-on foi contratado. Não alterar a branch Neon `production`, o site existente, o projeto Netlify `jf-transfer-executivo` ou os outros projetos Supabase.

## Referências oficiais

- [Migração Supabase → Neon](https://neon.com/docs/auth/migrate/from-supabase)
- [SDK Neon Auth e Data API](https://neon.com/docs/reference/javascript-sdk)
- [JWT Managed Better Auth](https://neon.com/docs/auth/guides/plugins/jwt)
- [Email OTP](https://neon.com/docs/auth/guides/plugins/email-otp)
- [Magic Link](https://neon.com/docs/auth/guides/plugins/magic-link)
- [Data API e RLS](https://neon.com/docs/data-api/get-started)
- [Neon Object Storage](https://neon.com/docs/storage/authentication)
- [Neon Functions](https://neon.com/docs/compute/functions/overview)
- [Netlify TanStack Start](https://docs.netlify.com/frameworks/tanstack-start/)
