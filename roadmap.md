# FestDecor delivery

## Código e banco

- [x] Transferir o código do site e preservar a identidade visual.
- [x] Migrar o cliente para `@neon/neon-js/supabase`.
- [x] Migrar autenticação para Neon Managed Better Auth.
- [x] Implementar login e cadastro por e-mail/senha, magic link e recuperação por OTP.
- [x] Remover SMS e retirar a promoção automática do primeiro cadastro a admin.
- [x] Migrar consultas PostgREST para Neon Data API.
- [x] Criar tabelas, RLS, funções, triggers, índices e constraint de agenda na branch `festdecor-preview`.
- [x] Criar SQL reproduzível em `database/neon/0001_festdecor_schema.sql`.
- [x] Criar bucket `product-images` e função Neon de assinatura de uploads/exclusões.
- [x] Integrar o adapter TanStack Start da Netlify e adicionar `netlify.toml`.
- [x] CI #249 passou: Prettier, ESLint, testes unitários e build de produção (run `51695246827`).
- [ ] Testar auth ponta a ponta com uma conta real.
- [ ] Testar upload/exclusão de imagens por HTTP no Deploy Preview.
- [ ] Criar conta da responsável e atribuir role `admin` manualmente após validação.
- [ ] Cadastrar produtos e serviços reais da FestDecor.

## Infraestrutura gratuita

- [x] Neon Free `FestDecor` (PostgreSQL 18, AWS us-east-1).
- [x] Branch Neon isolada `festdecor-preview`; branch padrão `production` preservada.
- [x] Neon Managed Better Auth e Data API ativos na prévia.
- [x] Magic Link e origens de prévia/localhost configurados.
- [x] Bucket `product-images` público para leitura criado; bucket privado `uploads` preservado.
- [x] Função `festdecorimages` implantada na Neon para presigned URL.
- [x] Projeto Netlify Free separado `festdecor-vianas`.
- [ ] Conectar o projeto Netlify ao repositório GitHub. O conector não disponibilizou a operação de link; deve ser concluída no painel Netlify.
- [ ] Gerar Deploy Preview e validar CORS/fluxos reais.
- [ ] SMTP, Google OAuth e verificação de e-mail próprios antes de produção.

## Proteções

- O site originalmente publicado permanece intacto; nenhum deploy foi iniciado.
- A branch Neon `production` não foi modificada.
- Nenhum produto, serviço, conta ou reserva foi copiado.
- Nenhum serviço pago ou add-on foi contratado.
- Não pausar nem alterar outros projetos Supabase existentes.

## Liberação de produção

Não fazer merge nem trocar domínio até autenticação, papéis, armazenamento, agenda, reservas, isolamento entre clientes e preview Netlify serem testados e aprovados pela responsável da FestDecor.
