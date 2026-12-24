# Auditoria do backend FestDecor

> **Atualização de arquitetura (24/12/2026):** este relatório registra apenas uma auditoria histórica e somente leitura do banco que pertencia ao projeto hospedado no provedor anterior. O código da branch `festdecor-transfer` foi desacoplado desse provedor e agora usa Supabase Auth diretamente. Nenhum projeto Supabase novo foi criado por esta alteração e nenhum dado foi copiado para outro banco. Portanto, as tabelas, contagens, usuário administrador e gatilhos descritos abaixo **não devem ser considerados estado de um Supabase independente** nem prova de que um novo backend já está pronto.

> O banco independente ainda precisa ser criado na organização escolhida, receber as migrations na ordem descrita em [AUTH_PROVIDER_SETUP.md](./AUTH_PROVIDER_SETUP.md), ter a conta inicial da responsável promovida a administradora e passar por testes de RLS. A base anterior não foi desligada nem alterada por esta refatoração.

Auditoria read-only realizada em 24/12/2026 no banco conectado ao projeto Lovable **Festdecor Vianas**. Nenhum registro existente foi alterado.

## O que foi confirmado

- Banco Lovable Cloud / PostgreSQL habilitado.
- Tabelas públicas encontradas: `products`, `user_roles`, `profiles`, `services`, `date_blocks`, `booking_requests` e `booking_status_history`.
- O banco tinha 1 usuário autenticado e 1 administrador na consulta de contagem.
- A tabela de produtos estava vazia (0 itens).
- RLS habilitado com políticas de cliente e administrador nas tabelas consultadas.
- O gatilho de criação automática de perfil está ativo em `auth.users`.
- Gatilhos de validação de reserva, histórico de status e bloqueio de datas estão ativos.
- Não havia gatilhos `trg_prevent_signup_if_admin_exists` nem `trg_assign_first_admin_role` ativos. Portanto, o gatilho antigo de bloqueio de cadastro após o primeiro administrador já não estava bloqueando novos clientes.
- `calendar_availability` expõe apenas datas/horários bloqueados ou confirmados, sem nomes, telefones ou dados de clientes.

## Políticas e regras observadas

- Clientes podem consultar seu próprio perfil e atualizar seus dados.
- Clientes podem inserir pedidos pendentes e consultar somente pedidos próprios.
- Apenas administradores podem atualizar pedidos, alterar serviços/itens, gerenciar datas bloqueadas e escrever no catálogo.
- Histórico de pedidos segue as permissões de leitura do pedido relacionado.
- O trigger `validate_booking_request` valida data, serviço ativo, bloqueios e sobreposição com horários já confirmados; usa lock transacional para serializar alterações do calendário.
- O trigger `audit_booking_status` registra alterações de estado.

## Limites da auditoria

- A consulta de dados de migração e a confirmação da constraint de exclusão da migration `0002_confirmed_booking_exclusion` não foram concluídas porque o limite de consultas do plano gratuito do Lovable foi atingido. A validação de conflito também existe no trigger `validate_booking_request`, mas a constraint adicional `confirmed_bookings_no_overlap` não deve ser marcada como confirmada até a leitura da tabela de migrações/constraints.
- Não foram criados usuários de teste nem pedidos fictícios no banco de produção.
- Não foram executados testes de tentativa de acesso com uma segunda conta real.
- Não foi possível obter permissão ao mesmo projeto pelo conector independente do Supabase; as leituras foram feitas somente pela conexão de banco do próprio projeto Lovable.
- O código e as migrations estão no GitHub, mas este documento não afirma que o branch já esteja publicado no domínio.

## Verificações necessárias antes de liberar

1. Confirmar a migration `0002_confirmed_booking_exclusion` no banco.
2. Testar cadastro de novo cliente com e-mail/telefone e confirmar que ele não recebe papel `admin`.
3. Testar acesso cruzado: Cliente A não pode ler nem alterar dados do Cliente B.
4. Testar login social e SMS com credenciais reais, limites e callbacks.
5. Confirmar SMTP e teste real de e-mail de confirmação/recuperação.
6. Criar serviços e kits reais no painel antes de anunciar reservas online.
7. Validar o site publicado em desktop e celular antes da troca de produção.

**Resultado:** a base principal de dados e as políticas de acesso estão presentes; o administrador existente foi preservado. A aprovação final de produção permanece condicionada às verificações acima.
