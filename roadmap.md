# FestDecor delivery

## Concluído no branch `festdecor-transfer`

- [x] Transferir o código do site e preservar a identidade visual/catálogo.
- [x] Construir autenticação de cliente por e-mail, senha, magic link e SMS OTP UI.
- [x] Adicionar fluxo de solicitação de orçamento, histórico do cliente e recuperação de senha.
- [x] Criar agenda administrativa, gestão de serviços/kits e bloqueio de datas.
- [x] Adicionar Termos de uso, Aviso de privacidade e consentimento.
- [x] Corrigir o consentimento comum para cadastro por e-mail, SMS e OAuth.
- [x] Retirar broker OAuth, storage de preview, telemetria e build preset específicos do Lovable.
- [x] Migrar a aplicação para Supabase direto e Vite/TanStack Start/Nitro independentes.
- [x] Configurar o projeto para deploy Vercel/Node e adicionar variáveis-modelo sem segredos.
- [x] CI aprovado no commit `ff23bd65e289e57f797006e3c92e11e772c7b589`: Prettier, ESLint (0 erros/8 avisos), 27 testes e build cliente/SSR/Nitro.

## Bloqueio de provisionamento

A criação de um novo projeto Free foi recusada porque a organização já tem dois projetos ativos no limite gratuito. Não pausei nem reutilizei os projetos ELOMOVA ou Véu Ascendente, e não alterei FoodFlow.

A alternativa na organização atual é Pro. Pela tabela oficial atual, a assinatura custa US$ 25/mês e inclui US$ 10/mês em créditos de compute. Com três projetos ativos no tamanho Micro (ELOMOVA, Véu Ascendente e FestDecor), a estimativa é aproximadamente **US$ 45/mês**; pode aumentar se algum projeto usar compute maior ou houver uso adicional. O projeto FoodFlow está inativo e não foi tocado.

Nenhuma atualização de plano ou cobrança foi autorizada de forma específica, então a criação do Supabase está pausada até aprovação do custo pelo responsável pelo faturamento. Consulte [Supabase pricing](https://supabase.com/pricing) e [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq).

## Pendências externas antes de produção

- [ ] Escolher a organização Supabase e criar um projeto independente na região de São Paulo (`sa-east-1`); conferir custos antes da criação.
- [ ] Aplicar migrations `0000`, criar a conta inicial da responsável em `/admin`, confirmar role `admin`, depois aplicar `0001` e `0002`.
- [ ] Confirmar a constraint de exclusão, RLS, triggers e advisors no novo banco.
- [ ] Definir o que será refeito/importado do banco antigo. Nenhuma conta, reserva, serviço ou produto foi migrado automaticamente.
- [ ] Configurar SMTP, Google OAuth, Apple e provedor SMS diretamente nos painéis seguros.
- [ ] Configurar variáveis de ambiente na hospedagem e testar cadastro, confirmação de e-mail, recuperação, OAuth, SMS e isolamento entre dois clientes.
- [ ] Importar o repositório na Vercel (ou outro host Node compatível), verificar preview no celular e desktop e só então apontar o domínio de produção.
- [ ] Cadastrar os serviços/kits e produtos reais da FestDecor antes de abrir os pedidos online.

**Estado atual:** código pronto para seguir com backend e hospedagem independentes; banco Supabase independente ainda não criado; publicação ainda não realizada.
