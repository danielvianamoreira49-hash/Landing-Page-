# FestDecor — estado da migração para Neon Free

Atualizado em 25/12/2026. O site originalmente publicado permanece intacto.

## Infraestrutura provisionada

**Neon Free**

- Projeto `FestDecor`, PostgreSQL 18, AWS us-east-1.
- Branch isolada `festdecor-preview`; a branch padrão `production` não foi alterada.
- Neon Managed Better Auth ativo, com e-mail/senha e Magic Link.
- Neon Data API ativa com Neon Auth.
- Origens confiáveis de localhost e Netlify adicionadas.
- Bucket público `product-images` e bucket privado preexistente `uploads` mantido.
- Função Neon `festdecorimages` implantada para gerar URLs assinadas de upload/exclusão. A validação do fluxo browser-to-storage ainda depende do deploy preview e teste HTTP.

**Esquema da aplicação**

- Tabelas `user_roles`, `profiles`, `products`, `services`, `date_blocks`, `booking_requests` e `booking_status_history` criadas na branch de prévia.
- RLS habilitada nas sete tabelas.
- Funções, triggers, índices e constraint de exclusão de horários confirmados criados.
- SQL reproduzível versionado em `database/neon/0001_festdecor_schema.sql`.
- Nenhuma conta, produto, serviço ou reserva foi migrado ou criado por seed.
- Nenhuma role admin foi concedida.

**Netlify Free**

- Projeto separado `festdecor-vianas` criado.
- SSO de equipe aplicado somente a previews.
- `netlify.toml` e adapter TanStack Start adicionados ao repositório.
- O repositório GitHub ainda não está vinculado ao projeto; nenhum deploy foi iniciado.
- A gravação de variáveis pelo conector retornou HTTP 403, então os endpoints públicos são definidos em `netlify.toml`. Nenhuma credencial privada está no arquivo.

## Código migrado

- Cliente `@neon/neon-js/supabase` para autenticação compatível e consultas PostgREST.
- Auth Managed Better Auth para e-mail/senha, link mágico e recuperação via OTP de e-mail.
- SMS/telefone removido do fluxo de login.
- Google compartilhado permanece apenas como configuração de teste; produção precisa de credencial OAuth própria.
- A recuperação de senha usa `forgetPassword.emailOtp`, `emailOtp.checkVerificationOtp` e `emailOtp.resetPassword`.
- O perfil do cliente pode ser criado pelo próprio cliente sob RLS.
- Upload e exclusão de fotos usam a função Neon server-side e URLs assinadas.
- O primeiro cadastro não é administrador. A rota admin aceita login apenas e a role deve ser atribuída manualmente à conta da responsável, após validação.

## Validação

- CI #202: Prettier, ESLint, testes e build de produção passaram.
- A autenticação ainda precisa de teste de ponta a ponta com uma conta real.
- Upload e exclusão de fotos ainda precisam de teste HTTP em um preview Netlify.
- O projeto Netlify ainda não tem repositório vinculado nem deploy.
- Não há verificação visual/funcional em navegador de produção.
- Não foi feita migração de dados antigos.

## Próximos passos obrigatórios

1. Vincular o projeto Netlify `festdecor-vianas` ao repositório GitHub. Manter `main` como produção e usar o PR/branch `festdecor-transfer` para prévia.
2. Confirmar a URL de Deploy Preview e validar CORS da função Neon no navegador.
3. Testar cadastro, login, magic link, recuperação por OTP e sessão persistente.
4. A responsável da FestDecor deve criar sua conta. Após validar o e-mail/ID com ela, conceder manualmente a role admin.
5. Cadastrar serviços/kits e produtos reais da FestDecor; não inventar dados de catálogo.
6. Testar upload e exclusão de imagem, isolamento entre duas contas, pedido de orçamento, bloqueios e conflito de horários.
7. Configurar SMTP próprio, OAuth próprio e verificação de e-mail para produção.
8. Só após testes e aprovação da responsável decidir se substitui a produção.

## Limites e proteção

O projeto permanece no plano Neon Free e o site no time Netlify Free. Não foram contratados upgrades ou add-ons pagos. Não modificar a branch Neon `production`, o domínio público existente, o site `jf-transfer-executivo` ou os demais projetos Supabase durante esta etapa.

## Referências oficiais

- [Migrar Supabase para Neon](https://neon.com/docs/auth/migrate/from-supabase)
- [Neon Managed Auth e Data API SDK](https://neon.com/docs/reference/javascript-sdk)
- [Email OTP e redefinição de senha](https://neon.com/docs/auth/guides/plugins/email-otp)
- [Data API e RLS](https://neon.com/docs/data-api/get-started)
- [Checklist de produção Auth](https://neon.com/docs/auth/production-checklist)
- [Neon Object Storage](https://neon.com/docs/storage/overview)
- [Planos e cotas](https://neon.com/docs/introduction/plans)
