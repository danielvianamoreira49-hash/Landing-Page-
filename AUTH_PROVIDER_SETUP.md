# Supabase Auth e migração independente — FestDecor

O aplicativo agora usa diretamente o Supabase Auth. Não usa mais o broker OAuth do construtor anterior nem depende dele para executar o código.

**Nenhuma credencial está armazenada neste repositório.** Nunca cole Client Secrets, chaves privadas, tokens SMS, connection strings com senha ou a chave service_role em mensagens, issues ou arquivos versionados.

> **Estado do provisionamento (24/12/2026):** o projeto Supabase independente ainda não foi criado. A organização gratuita já atingiu o limite de dois projetos ativos. O upgrade Pro necessário na organização atual teria estimativa aproximada de US$ 45/mês para os três projetos ativos em Micro, conforme uso/tamanho de compute. Nenhuma mudança de plano foi feita. A criação só continua após aprovação específica desse custo pelo responsável pelo faturamento. Os projetos existentes permanecem intactos.

## 1. Variáveis de ambiente

Configure no host e no arquivo local .env.local:

| Variável                      | Onde é usada                          | Sensibilidade |
| ----------------------------- | ------------------------------------- | ------------- |
| VITE_SUPABASE_URL             | Browser                               | Pública       |
| VITE_SUPABASE_PUBLISHABLE_KEY | Browser                               | Pública       |
| SUPABASE_URL                  | Servidor                              | Pública       |
| SUPABASE_PUBLISHABLE_KEY      | Servidor                              | Pública       |
| SUPABASE_SERVICE_ROLE_KEY     | Código server-only, quando necessário | **Segredo**   |
| SUPABASE_DB_URL               | Drizzle/migrations                    | **Segredo**   |

As chaves publishable podem ficar no frontend; a chave service_role e a senha da connection string nunca. Não use prefixo VITE_ para segredos.

## 2. Migração do banco

As migrations estão em drizzle/migrations. A migração inicial cria um mecanismo de primeiro administrador; a migration seguinte exige que esse administrador exista antes de remover o bloqueio de cadastro administrativo.

Para um banco realmente novo, siga esta ordem em uma janela de manutenção, antes de publicar o site:

1. Crie um projeto Supabase independente e guarde as credenciais no painel seguro.
2. Aplique somente 0000_create_festdecor_schema.sql.
3. Antes de abrir o site ao público, crie a conta inicial da responsável em /admin. A migration inicial promove somente o primeiro usuário a administrador.
4. Confirme no banco que a conta inicial possui a role admin.
5. Aplique 0001_customer_services_and_booking_security.sql.
6. Aplique 0002_confirmed_booking_exclusion.sql. Se o banco não aceitar a constraint GiST, pare e corrija a causa; não pule silenciosamente a proteção de conflito.
7. Revise políticas RLS, gatilhos, funções e extensões pelo painel/advisors.
8. Teste com duas contas diferentes. Só depois configure o domínio público e abra o cadastro de clientes.

**Não aplique todas as migrations de uma vez num banco vazio:** a segunda migration depende da existência do administrador inicial. Não importe registros de um backend antigo sem um dump validado e revisão de correspondência de IDs. Nenhuma conta nem pedido foi copiado por esta alteração.

O comando Drizzle usa SUPABASE_DB_URL. Guarde a connection string apenas no ambiente seguro de execução de migrations.

## 3. URLs autorizadas

Em Authentication → URL Configuration:

- Site URL: domínio oficial HTTPS.
- Redirect URLs:
  - https://SEU-DOMINIO/auth/callback
  - https://SEU-DOMINIO/reset-password
  - http://localhost:3000/auth/callback e http://localhost:3000/reset-password apenas em desenvolvimento.

Use URLs exatas, sem curingas amplos. Para Google/Apple, cadastre no provedor externo o callback exibido pelo painel Supabase, geralmente https://<project-ref>.supabase.co/auth/v1/callback; confirme o valor real na configuração do seu projeto.

## 4. E-mail e senha / link mágico

1. Em Authentication → Sign In / Providers, mantenha Email habilitado.
2. Decida a política de confirmação; para produção, mantenha confirmação de e-mail.
3. Configure SMTP próprio com remetente e domínio verificados.
4. Revise templates de confirmação, magic link e recuperação em português.
5. Teste envio, expiração, reenvio, spam e abertura dos callbacks no domínio correto.

Não use o limite de e-mail de teste como solução permanente para clientes reais.

Referências: [Passwordless email sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## 5. Google

1. Habilite Google em Authentication → Sign In / Providers.
2. No Google Cloud Console, configure a tela de consentimento e crie um OAuth Client do tipo Web.
3. Cadastre o callback exato exibido no painel Supabase.
4. Insira Client ID e Client Secret diretamente no painel seguro do provedor, nunca no repositório.
5. Teste em janela anônima, desktop, Safari/iOS e confirme o retorno para /auth/callback.

Referência: [Supabase — Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google).

## 6. Apple ID

É necessário acesso ao Apple Developer para cadastrar e validar o login web.

1. Habilite Apple em Authentication → Sign In / Providers.
2. Crie um Services ID para o site.
3. Configure o domínio oficial e Return URL conforme o painel Supabase solicitar.
4. Crie a chave Sign in with Apple e proteja Key ID, Team ID e arquivo privado .p8.
5. Informe as credenciais somente no painel seguro.
6. Teste com Apple ID real em Safari/iPhone e desktop.

O botão oferece autenticação Apple no site responsivo; não cria um aplicativo iOS nativo. O e-mail privado de retransmissão da Apple pode exigir atenção aos e-mails de confirmação.

Referência: [Supabase — Apple sign-in](https://supabase.com/docs/guides/auth/social-login/auth-apple).

## 7. Telefone / SMS OTP

O app usa signInWithOtp({ phone }) e verifyOtp({ type: "sms" }). O telefone é normalizado para E.164, mas o envio não funciona antes de configurar um provedor.

1. Escolha um provedor que entregue SMS no Brasil.
2. Configure credenciais, remetente e template no painel Auth do Supabase.
3. Armazene os segredos somente no painel seguro.
4. Configure CAPTCHA, limites de envio e monitoramento contra abuso.
5. Teste código correto, inválido, expirado, reenvio, números com DDD e internacionais.

SMS pode gerar cobrança por mensagem. Verifique tarifas e cobertura antes de ativar.

Referência: [Supabase — Phone Login](https://supabase.com/docs/guides/auth/phone-login).

## 8. Papéis e isolamento

- Cadastro público cria clientes; a role admin é definida por mecanismo de primeiro acesso no banco, nunca por user_metadata no browser.
- A role administrativa fica em public.user_roles.
- Clientes podem consultar somente o próprio perfil e pedidos.
- Clientes não podem alterar produtos, serviços, bloqueios nem estados de pedidos.
- Uma solicitação começa pending; não é reserva confirmada nem pagamento.
- Não relaxe RLS para contornar erro de interface.

## 9. Checklist de liberação

- [ ] Migrations 0000, 0001 e 0002 aplicadas e verificadas na ordem.
- [ ] Conta da responsável tem role admin.
- [ ] SMTP e confirmação de e-mail testados.
- [ ] Google e Apple testados com callbacks reais.
- [ ] SMS testado com limites e orçamento.
- [ ] Cliente A não consegue consultar dados do Cliente B.
- [ ] Cliente não consegue gravar no catálogo, serviços, bloqueios ou reservas.
- [ ] Administrador consegue gerir pedidos, serviços, datas e catálogo.
- [ ] Datas bloqueadas e horários confirmados são rejeitados pelo banco.
- [ ] Preview verificada em celular e desktop.
- [ ] Lint, testes e build passam no GitHub Actions.
- [ ] Domínio só é apontado após concluir a migração e testes.
