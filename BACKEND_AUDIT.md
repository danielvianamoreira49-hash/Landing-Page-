# Auditoria do backend FestDecor

Atualizado em 25/12/2026. Este documento diferencia a auditoria histórica do backend de origem e o estado real da nova branch Neon de prévia.

## Auditoria histórica do backend de origem

A leitura anterior do projeto Lovable/Festdecor Vianas encontrou as tabelas de catálogo, perfis, serviços, bloqueios e solicitações. Naquela leitura havia um usuário autenticado e um administrador; a tabela de produtos estava vazia. Essa consulta foi somente leitura.

Esse registro histórico não é prova de que os dados foram migrados. Nenhuma conta, senha, produto, serviço, reserva ou imagem do backend de origem foi importada para a Neon. Hashes de senha do provedor anterior não são compatíveis com Neon Managed Better Auth.

## Estado verificado na Neon

Projeto Neon Free `FestDecor`, branch isolada `festdecor-preview`:

- Tabelas `user_roles`, `profiles`, `products`, `services`, `date_blocks`, `booking_requests` e `booking_status_history` criadas.
- RLS habilitada nas sete tabelas.
- Políticas de leitura pública limitadas ao catálogo de produtos e serviços ativos.
- Clientes podem consultar somente o próprio perfil e as próprias solicitações.
- Escrita administrativa é controlada pela role `admin`.
- O primeiro usuário não é promovido automaticamente.
- Funções de validação de agenda, auditoria de status e disponibilidade criadas.
- Constraint de exclusão impede sobreposição entre reservas confirmadas.
- Data API ativa e vinculada ao Neon Managed Better Auth.
- Bucket `product-images` público para leitura e bucket `uploads` privado preservado.
- Função Neon `festdecorimages` tem implantação ativa concluída (deployment #4). O fluxo HTTP de assinatura e upload ainda não foi validado em navegador.

Contagens verificadas na prévia na última auditoria: 0 papéis admin, 0 produtos, 0 serviços e 0 reservas. Nenhuma conta de aplicação foi criada para o usuário.

## Regras de segurança

- Cadastro público cria clientes; não concede acesso administrativo.
- A role `admin` deve ser concedida manualmente à conta da responsável, após ela criar e verificar sua conta.
- O roteiro `database/neon/0002_grant_initial_admin_TEMPLATE.sql` contém um modelo de concessão manual; precisa receber o e-mail verificado correto antes da execução.
- Clientes não podem alterar catálogo, serviços, bloqueios ou status de solicitações.
- Solicitações começam pendentes e não equivalem a reservas confirmadas ou pagamentos.
- Datas bloqueadas e conflitos de horários confirmados são recusados no banco.
- Credenciais S3 são injetadas no runtime da função Neon; não devem ser incluídas no frontend, no GitHub ou em variáveis `VITE_*`.

## Validação ainda pendente

- Teste real de cadastro, login, magic link, recuperação por OTP e restauração da sessão.
- Teste com duas contas para confirmar isolamento entre clientes.
- Teste HTTP do upload/exclusão de fotos na função Neon.
- Teste visual e funcional do Deploy Preview Netlify.
- Criação da conta da responsável, verificação de identidade e concessão manual de admin.
- Cadastro ou migração dos dados reais do catálogo e serviços.
- Configuração de SMTP próprio, OAuth próprio e verificação de e-mail antes de produção.

## Hospedagem e publicação

O projeto Netlify Free `festdecor-vianas` foi criado, mas o repositório GitHub ainda não está vinculado e não há deploys. A integração Netlify disponível nesta sessão não expõe uma operação de conexão de repositório. O vínculo precisa ser concluído no painel Netlify. O site atual e os outros projetos Supabase foram preservados sem alterações.

**Resultado:** backend Neon de prévia criado e protegido por RLS; CI de código está sendo validado. Não declarar produção pronta até concluir os testes acima.
