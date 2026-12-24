# FestDecor delivery

## Concluído no branch `festdecor-transfer`

- [x] Transferir o código do site e preservar a identidade visual/catálogo.
- [x] Construir autenticação de cliente por e-mail, senha, magic link e SMS OTP UI (o SMS será removido na migração Neon).
- [x] Adicionar fluxo de solicitação de orçamento, histórico do cliente e recuperação de senha.
- [x] Criar agenda administrativa, gestão de serviços/kits e bloqueio de datas.
- [x] Adicionar Termos de uso, Aviso de privacidade e consentimento.
- [x] Retirar broker OAuth, storage de preview, telemetria e build preset específicos do Lovable.
- [x] CI do código Supabase anterior aprovado no run [#132](https://github.com/danielvianamoreira49-hash/Landing-Page-/actions/runs/51683064722).

## Infraestrutura gratuita provisionada

- [x] Criar organização Neon Free e projeto `FestDecor` (PostgreSQL 18, AWS us-east-1).
- [x] Preservar a branch padrão Neon `production` sem alterações e criar branch isolada `festdecor-preview`.
- [x] Confirmar Neon Managed Better Auth ativo na branch de prévia.
- [x] Habilitar Data API na branch de prévia com Neon Auth.
- [x] Habilitar Magic Link e autorizar domínios do site de prévia e localhost.
- [x] Criar bucket `product-images` com leitura pública na branch de prévia e preservar o bucket privado `uploads`.
- [x] Criar projeto Netlify Free separado `festdecor-vianas`.
- [x] Aplicar SSO de equipe somente a contextos não-prod; produção permanece não protegida por essa regra.

## Pendências técnicas antes de qualquer deploy funcional

- [ ] Vincular o Netlify `festdecor-vianas` ao repositório GitHub `danielvianamoreira49-hash/Landing-Page-` e configurar branch de prévia `festdecor-transfer`.
- [ ] Resolver a gravação de variáveis de ambiente no Netlify: a tentativa da integração para `VITE_NEON_URL` retornou HTTP 403; nenhuma variável foi salva.
- [ ] Migrar o cliente `@supabase/supabase-js` para `@neon/neon-js/supabase`, mantendo as chamadas compatíveis.
- [ ] Remover o fluxo SMS e adaptar redefinição de senha e verificação de e-mail.
- [ ] Converter as migrations Supabase para Neon: FKs apontando para `neon_auth.user(id)`, RLS com `auth.uid()`, sem triggers em tabelas internas do Neon Auth.
- [ ] Criar e revisar tabelas `products`, `profiles`, `services`, `date_blocks`, `booking_requests` e histórico na branch Neon de prévia. Nenhuma dessas tabelas de aplicação foi criada ainda.
- [ ] Implementar upload seguro no bucket `product-images` via servidor/URLs pré-assinadas; não expor credenciais S3 ao browser.
- [ ] Criar a conta da responsável e conceder o papel admin manualmente após confirmar a identidade, sem auto-promoção do primeiro visitante.
- [ ] Atualizar testes e rodar format, lint, testes e build no GitHub Actions.
- [ ] Validar com duas contas diferentes: isolamento dos pedidos, painel admin, catálogo, upload de imagens, disponibilidade, bloqueios e conflitos de horário.
- [ ] Configurar SMTP próprio, verificação de e-mail e OAuth próprios para produção.
- [ ] Somente após aprovação e testes completos, decidir quando substituir a produção. Não alterar o site atual nem o domínio nesta fase.

## Restrições e limites

- Não contratar Supabase Pro, Neon pago, Netlify pago, nem add-ons.
- Não pausar, reutilizar ou modificar os outros projetos Supabase do usuário.
- A infraestrutura e o app atual ainda são ambientes diferentes; não anunciar o backend como concluído.
- O site publicado permanece intacto; nenhuma publicação funcional nova foi iniciada.
