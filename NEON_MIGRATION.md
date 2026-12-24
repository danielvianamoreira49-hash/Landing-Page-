# FestDecor — estado da migração para Neon Free

Atualizado em 24/12/2026. Este documento separa recursos provisionados de tarefas pendentes.
O site já publicado permanece intacto.

## Infraestrutura provisionada

**Neon Free**
- Projeto `FestDecor`, PostgreSQL 18, AWS us-east-1.
- Branch isolada `festdecor-preview`, em estado ready.
- Branch padrão `production` preservada.
- Neon Managed Better Auth habilitado na prévia.
- Data API ativa com autenticação Neon Auth.
- Magic Link ativo, com validade de 10 minutos.
- Origens confiáveis de prévia e localhost adicionadas.
- Bucket público `product-images` criado na prévia.
- Bucket privado `uploads` existente preservado.

**Netlify Free**
- Projeto separado `festdecor-vianas` criado.
- SSO de equipe aplicado apenas às prévias.
- Produção não recebeu essa regra de proteção.
- Repositório GitHub ainda não está vinculado.
- Nenhum build ou deploy foi iniciado.
- A tentativa de gravar `VITE_NEON_URL` retornou HTTP 403.
- Nenhuma variável de ambiente foi gravada no Netlify.

## Código e banco ainda pendentes

- O app ainda importa `@supabase/supabase-js` e aponta para Supabase.
- A migração para `@neon/neon-js/supabase` não foi feita.
- As tabelas de aplicação ainda não existem na Neon.
- As migrations Supabase precisam ser adaptadas para o Neon.
- O fluxo de SMS não é suportado pelo caminho Managed Better Auth.
- Upload de imagens via Neon Object Storage ainda não foi implementado.
- Nenhuma conta, produto, serviço ou reserva foi copiada.

## Cuidados de segurança

- Usuários gerenciados ficam em `neon_auth.user`, não em `auth.users`.
- Use `auth.uid()` ou `auth.user_id()` nas políticas RLS.
- Não crie triggers em tabelas internas gerenciadas pelo Neon Auth.
- Conceda papel admin manualmente após validar a conta da responsável.
- Nunca promova automaticamente o primeiro visitante a administrador.
- Não envie chaves S3 ou credenciais privilegiadas ao navegador.
- Hashes de senha Supabase não são portáveis; clientes precisarão criar contas novas.
- Google compartilhado é somente para desenvolvimento.
- Produção exige OAuth próprio, SMTP próprio e verificação de e-mail.

## Próximas etapas

- Vincular `festdecor-vianas` ao repositório GitHub.
- Usar `festdecor-transfer` como branch de prévia.
- Configurar `VITE_NEON_URL` no contexto de prévia.
- Migrar autenticação e consultas para o SDK Neon.
- Converter as migrations e revisar RLS e permissões.
- Implementar upload seguro de imagens.
- Criar a conta da responsável e conceder papel admin manualmente.
- Rodar lint, testes e build no GitHub Actions.
- Testar catálogo, contas, agenda, reservas e painel administrativo.
- Só depois de validar a prévia, avaliar uma publicação.

## Limites

O plano permanece gratuito, dentro das cotas da Neon e da Netlify.
Nenhum upgrade ou add-on pago foi contratado.
O site atual e os demais projetos Supabase não foram alterados.

## Documentação oficial

- [Migração do Supabase para Neon](https://neon.com/docs/auth/migrate/from-supabase)
- [SDK Neon Auth e Data API](https://neon.com/docs/reference/javascript-sdk)
- [Data API e RLS](https://neon.com/docs/data-api/get-started)
- [Checklist de produção Auth](https://neon.com/docs/auth/production-checklist)
- [Neon Object Storage](https://neon.com/docs/storage/overview)
- [Planos e cotas](https://neon.com/docs/introduction/plans)
