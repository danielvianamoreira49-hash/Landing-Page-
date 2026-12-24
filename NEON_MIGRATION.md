# FestDecor — migração para Neon Free

Atualizado em 24/12/2026. Este documento separa o que foi efetivamente provisionado do que ainda precisa de código, validação e conexão de hospedagem. O site que já está publicado continua intocado.

## O que já foi provisionado

**Conta Neon**
- Organização: `Daniel`, plano `Free`.
- Projeto: `FestDecor`, PostgreSQL 18, AWS us-east-1 (N. Virginia).
- A branch padrão `production` foi preservada e não recebeu alterações desta migração.

**Ambiente de prévia**
- Branch: `festdecor-preview` (isolada da branch padrão).
- Banco: `neondb`.
- Neon Managed Better Auth já habilitado nessa branch.
- Data API habilitada com autenticação Neon Auth.
- Magic Link habilitado (10 minutos).
- Domínios confiáveis adicionados: `https://festdecor-vianas.netlify.app`, `https://festdecor-preview--festdecor-vianas.netlify.app` e `http://localhost:5173`.
- Bucket público `product-images` criado para leitura das imagens. O bucket privado preexistente `uploads` foi mantido.
- A URL pública base do banco, usada pelo SDK no build da prévia, é `https://ep-little-morning-bl54nmyp.c-17.us-east-1.aws.neon.tech/neondb`. Ela não contém senha nem credencial privada.

**Netlify**
- Novo projeto vazio `festdecor-vianas` criado no time Free.
- Pré-visualizações protegidas por login SSO do time; a regra não foi aplicada à produção.
- O repositório GitHub ainda não está vinculado e nenhum build/deploy foi iniciado.
- A gravação de variáveis de ambiente via integração retornou HTTP 403. Portanto, nenhuma variável foi salva no Netlify. Não existe deploy de aplicação nesse site até agora.

## O que ainda NÃO foi migrado ou testado

- O código da branch `festdecor-transfer` ainda importa `@supabase/supabase-js` e aponta para Supabase. A migração do cliente, autenticação, consultas e Storage ainda não foi feita.
- Nenhuma tabela do app (`products`, `services`, `profiles`, `booking_requests`, `date_blocks`, etc.) foi criada no banco Neon. O esquema `neon_auth` foi provisionado pelo serviço de autenticação.
- As migrations Supabase atuais não podem ser aplicadas sem adaptação: referenciam `auth.users`, políticas/objetos `storage.objects` e gatilhos que não se aplicam ao esquema Neon.
- A primeira conta de administrador ainda não existe. O papel admin deve ser concedido de forma controlada após a responsável criar sua própria conta, nunca por promoção automática do primeiro visitante.
- O login por SMS não é suportado no caminho de migração Managed Better Auth; o botão/fluxo precisa ser removido ou substituído.
- Google compartilhado é apenas para desenvolvimento. Google de produção exige OAuth Client próprio; Apple exige credenciais próprias e acesso ao Apple Developer.
- O SMTP compartilhado da Neon é adequado a desenvolvimento/teste. Para produção, configure SMTP próprio e ative verificação de e-mail.
- Upload de fotos ainda não foi implementado. Leituras públicas do bucket são permitidas; uploads/exclusões exigem credencial no servidor ou URLs pré-assinadas curtas. Nunca entregar chaves S3 ao navegador.
- A variável `VITE_NEON_URL` ainda não foi gravada no Netlify por causa do HTTP 403.

## Próximos passos técnicos obrigatórios

1. Vincular o site Netlify `festdecor-vianas` ao repositório GitHub `danielvianamoreira49-hash/Landing-Page-`, selecionando a branch `festdecor-transfer` como branch de prévia (não produção).
2. Configurar `VITE_NEON_URL` no contexto de Deploy Preview/branch. É uma URL pública de endpoint, sem senha; não armazenar credenciais privilegiadas no frontend.
3. Adaptar o cliente para `@neon/neon-js/supabase` e remover os fluxos incompatíveis.
4. Converter as migrations para a estrutura Neon: as FKs de usuários devem apontar para `neon_auth.user(id)`; manter `auth.uid()`/RLS; remover triggers em tabelas internas de Neon Auth e substituir o bootstrap de admin por concessão manual controlada.
5. Aplicar o esquema somente em `festdecor-preview`, conferir grants/RLS e testar isolamento entre clientes.
6. Implementar upload server-side/presigned para o bucket `product-images`.
7. Executar format, lint, testes e build no GitHub Actions; validar cadastro, login, sessão, recuperação, catálogo, imagens, agenda, reservas e painel.
8. Revisar SMTP/OAuth/verificação de e-mail e segurança antes de qualquer publicação.
9. Só depois de testes e aprovação da responsável, decidir se e quando substituir a produção. Não alterar a branch padrão, domínio ou site atual durante a fase de prévia.

## Limites do plano gratuito

O projeto permanece no plano Neon Free e o site no time Netlify Free. A utilização está sujeita às cotas e limites desses planos; não há garantia de disponibilidade ilimitada. Nenhum upgrade ou add-on pago foi contratado.

## Referências oficiais

- [Migrar Supabase para Neon](https://neon.com/docs/auth/migrate/from-supabase)
- [SDK Neon Auth + Data API](https://neon.com/docs/reference/javascript-sdk)
- [Data API e RLS](https://neon.com/docs/data-api/get-started)
- [Produção do Managed Better Auth](https://neon.com/docs/auth/production-checklist)
- [Neon Object Storage](https://neon.com/docs/storage/overview)
- [Planos e cotas Neon](https://neon.com/docs/introduction/plans)
