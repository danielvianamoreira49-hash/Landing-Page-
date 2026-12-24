# FestDecor — estado da migração para Neon Free

Atualizado em 24/12/2026. Este documento separa recursos provisionados de tarefas pendentes.
O site já publicado permanece intacto.

## Infraestrutura provisionada

**Neon Free.** Projeto `FestDecor`, PostgreSQL 18, AWS us-east-1. Foi criada a branch
isolada `festdecor-preview`, que está pronta. A branch padrão `production` foi preservada.

**Autenticação e API.** Neon Managed Better Auth e Data API estão ativos na branch
de prévia. Magic Link está ativo, com validade de 10 minutos. As origens confiáveis
de prévia e localhost foram adicionadas.

**Armazenamento.** O bucket público `product-images` foi criado na branch de prévia.
O bucket privado `uploads` existente foi preservado.

**Netlify Free.** O projeto separado `festdecor-vianas` foi criado. A proteção SSO
foi aplicada somente a previews. O repositório GitHub ainda não está vinculado.
Nenhum build ou deploy foi iniciado. A tentativa de gravar `VITE_NEON_URL` retornou
HTTP 403 e nenhuma variável foi salva.

## Código e banco ainda pendentes

O app ainda importa `@supabase/supabase-js` e aponta para Supabase. A migração
para `@neon/neon-js/supabase` ainda não foi feita.

As tabelas de aplicação ainda não existem na Neon. As migrations Supabase precisam
ser adaptadas. Nenhuma conta, produto, serviço ou reserva foi copiada.

O fluxo SMS não é suportado pelo caminho Managed Better Auth. O upload de imagens
via Neon Object Storage ainda não foi implementado.

## Cuidados de segurança

Os usuários gerenciados ficam em `neon_auth.user`, não em `auth.users`.
Use `auth.uid()` ou `auth.user_id()` nas políticas RLS.

Não crie triggers nas tabelas internas gerenciadas pelo Neon Auth. Conceda o papel
admin manualmente após validar a conta da responsável. Nunca promova automaticamente
o primeiro visitante a administrador.

Não envie chaves S3 ou credenciais privilegiadas ao navegador. Hashes de senha
Supabase não são portáveis; clientes precisarão criar contas novas.

Google compartilhado é somente para desenvolvimento. Produção exige OAuth próprio,
SMTP próprio e verificação de e-mail.

## Próximas etapas

Vincular `festdecor-vianas` ao repositório GitHub e usar `festdecor-transfer`
como branch de prévia. Configurar `VITE_NEON_URL` no contexto de prévia.

Migrar autenticação e consultas para o SDK Neon. Converter as migrations e revisar
RLS e permissões. Implementar upload seguro de imagens.

Criar a conta da responsável e conceder papel admin manualmente. Rodar lint,
testes e build no GitHub Actions. Testar catálogo, contas, agenda, reservas
e painel administrativo.

Só depois de validar a prévia, avaliar uma publicação.

## Limites

O plano permanece gratuito, dentro das cotas da Neon e da Netlify.
Nenhum upgrade ou add-on pago foi contratado. O site atual e os demais projetos
Supabase não foram alterados.

## Documentação oficial

- [Migração do Supabase para Neon](https://neon.com/docs/auth/migrate/from-supabase)
- [SDK Neon Auth e Data API](https://neon.com/docs/reference/javascript-sdk)
- [Data API e RLS](https://neon.com/docs/data-api/get-started)
- [Checklist de produção Auth](https://neon.com/docs/auth/production-checklist)
- [Neon Object Storage](https://neon.com/docs/storage/overview)
- [Planos e cotas](https://neon.com/docs/introduction/plans)
