# Validação técnica — FestDecor

Atualizado em 25/12/2026.

## CI

A branch de trabalho é `festdecor-transfer`; a PR #1 permanece Draft e não foi mesclada. Os runs #202, #210 e #217 concluíram com sucesso em versões anteriores da migração. O run #236 está validando as últimas mudanças de autenticação, armazenamento e limpeza de integrações antigas.

O pipeline executa:

- Instalação de dependências com Bun.
- Prettier (aplicação e checagem).
- ESLint.
- Vitest.
- Build de produção com adapter Netlify TanStack Start.
- Atualização automática de formatação/lockfile na branch de prévia.

## O que foi migrado

- Cliente do app para `@neon/neon-js/supabase`.
- Neon Managed Better Auth para cadastro/login por e-mail e senha, Magic Link e recuperação por OTP.
- Cookies cross-origin para sessão Neon.
- Data API como backend PostgREST.
- SQL próprio Neon com sete tabelas e RLS.
- Verificação de papel administrativo sem promoção automática de visitante.
- Upload e remoção de imagens por URLs assinadas geradas no servidor Neon.
- Adapter TanStack Start para Netlify e configuração `netlify.toml`.

## Estado do banco de prévia

- Sete tabelas de aplicação criadas.
- RLS habilitada em todas as sete.
- Data API ativa com Neon Auth.
- Bucket `product-images` público para leitura e bucket `uploads` privado preservado.
- Função Neon `festdecorimages` com deployment ativo #4.
- Contagens verificadas: zero admin, zero produtos, zero serviços e zero solicitações. Nenhum dado de origem foi importado.

## Testes ainda não realizados

- Teste ponta a ponta com autenticação real e restauração de sessão.
- Teste do upload/exclusão de fotos no navegador.
- Teste de isolamento entre duas contas.
- Teste visual de todas as rotas no Deploy Preview Netlify.
- Teste da agenda com serviço real, bloqueio de data e sobreposição de horários.
- Concessão e validação do acesso admin da responsável.

## Restrições atuais

O projeto Netlify `festdecor-vianas` existe, mas não está conectado ao repositório GitHub e não possui deploy. A integração Netlify não expõe uma ação para vincular o repositório; é necessário realizar o vínculo no painel. A configuração `netlify.toml` já contém build, adapter e URLs públicas Neon.

Nenhuma migração foi feita para a branch Neon `production`. Nenhum deploy foi feito. O site atualmente publicado e os outros projetos Supabase permanecem intactos. Nenhum plano pago ou add-on foi contratado.
