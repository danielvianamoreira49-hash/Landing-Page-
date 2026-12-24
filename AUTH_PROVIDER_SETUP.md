# Configuração dos provedores de autenticação — FestDecor

Este documento descreve a configuração externa necessária para que os métodos de login do site funcionem em produção. **Nenhuma credencial está armazenada neste repositório.** Nunca cole Client Secrets, chaves privadas, tokens SMS ou a chave `service_role` em mensagens, issues, código do navegador ou arquivos versionados.

## Estado do código

| Método                 | Código                                        | Configuração externa                                 |
| ---------------------- | --------------------------------------------- | ---------------------------------------------------- |
| E-mail e senha         | Implementado                                  | Confirmar SMTP e política de confirmação             |
| Link mágico por e-mail | Implementado para contas existentes           | Confirmar SMTP e URLs de retorno                     |
| Recuperação de senha   | Implementada                                  | Confirmar SMTP e URL de retorno                      |
| Google                 | Lovable OAuth broker ou Supabase OAuth direto | Habilitar provedor e configurar credenciais/callback |
| Apple ID               | Lovable OAuth broker ou Supabase OAuth direto | Configurar Apple Services ID, chave e callback       |
| Telefone por SMS       | Fluxo OTP preparado com Supabase Auth         | Configurar provedor SMS, template, CAPTCHA e limites |

O código suporta dois modos de OAuth social:

- `VITE_AUTH_MODE=lovable` (padrão): usa `@lovable.dev/cloud-auth-js`, um broker OAuth legado para projetos Lovable. É a opção prevista enquanto o app roda na hospedagem Lovable.
- `VITE_AUTH_MODE=supabase`: usa `supabase.auth.signInWithOAuth` diretamente. Para hospedar fora do Lovable, habilite Google e Apple no provedor Auth do backend Supabase e configure suas credenciais e callbacks. Não basta apenas mudar a variável.

O pacote `@lovable.dev/cloud-auth-js` se descreve como um broker OAuth legado para projetos Lovable. Portanto, não conte com o modo `lovable` em uma hospedagem externa independente.

Não habilite um método no site como se estivesse pronto antes de fazer um teste real no domínio de produção.

## 1. URLs de retorno

No painel de autenticação do backend:

1. Defina **Site URL** para o domínio oficial publicado, usando HTTPS.
2. Adicione à lista de Redirect URLs:
   - `https://SEU-DOMINIO/auth/callback`
   - `https://SEU-DOMINIO/reset-password`
   - A origem de preview do Lovable, apenas enquanto estiver em teste.
   - `http://localhost:3000/auth/callback` e `http://localhost:3000/reset-password` somente para desenvolvimento local, caso a porta escolhida seja 3000.

O app usa a rota `/auth/callback` para confirmação de e-mail, magic link e retorno OAuth; recuperação de senha usa `/reset-password`. Use URLs exatas e evite curingas amplos em produção.

Para OAuth no Supabase, o provedor precisa receber exatamente o callback exibido na tela de configuração do projeto. Em projetos Supabase hospedados, normalmente o callback segue o formato `https://<project-ref>.supabase.co/auth/v1/callback`; **confirme o endereço real no painel** antes de cadastrá-lo no provedor externo. A autenticação Lovable Cloud pode intermediar o fluxo; nesse caso, use o callback mostrado pela configuração Lovable, não invente outro.

Referência: [Supabase — Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).

## 2. E-mail e senha / link mágico

1. Em Authentication, mantenha habilitado o provedor Email.
2. Decida se o cadastro exigirá confirmação de e-mail. A recomendação para produção é manter confirmação ativada.
3. Configure SMTP próprio, remetente verificado e domínio de envio.
4. Revise os templates de confirmação, magic link e recuperação de senha em português.
5. Teste recebimento, expiração, reenvio e links abrindo no domínio correto; revise spam e SPF/DKIM conforme o seu provedor de e-mail.

Não use o limite de envio padrão de teste como solução permanente para clientes reais.

Referências: [Passwordless email sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## 3. Google

1. Se usar `VITE_AUTH_MODE=supabase`, habilite Google nas configurações de Auth do backend. No modo Lovable, verifique se o Google OAuth broker está habilitado no painel Lovable.
2. No Google Cloud Console, configure a tela de consentimento OAuth e crie um OAuth Client do tipo Web.
3. Cadastre os domínios permitidos e o callback exato informado pelo painel de autenticação.
4. Copie Client ID e Client Secret diretamente para o formulário seguro de configuração do provedor.
5. Teste em janela anônima, desktop e Safari/iOS; confira também o retorno para `/auth/callback`.

Não coloque Client Secret no frontend, em `VITE_*`, no GitHub ou em `.env.example`.

Referência: [Supabase — Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Pacote OAuth Lovable](https://www.npmjs.com/package/@lovable.dev/cloud-auth-js).

## 4. Apple ID / Sign in with Apple

É necessário acesso ao Apple Developer para cadastrar e validar o app web.

1. No modo `VITE_AUTH_MODE=supabase`, habilite Sign in with Apple nas configurações de Auth do backend e cadastre suas credenciais. No modo Lovable, configure o provedor pelo painel Lovable, se disponível para o projeto.
2. Crie um Services ID para a aplicação web.
3. Configure o domínio oficial e a Return URL exatamente como o painel do backend/provedor solicitar.
4. Crie uma chave Sign in with Apple e guarde com segurança o Key ID, Team ID e arquivo privado `.p8`.
5. Informe Services ID, Team ID, Key ID e segredo/client secret gerado somente no formulário seguro do provedor.
6. Teste com um Apple ID real em Safari no iPhone/iPad e também em desktop.

O botão do site não cria um aplicativo nativo para iOS. Ele oferece autenticação Apple no site responsivo, em navegadores compatíveis. O endereço de e-mail privado de retransmissão do Apple pode exigir atenção aos e-mails de confirmação.

Referência: [Apple — Supabase Auth](https://supabase.com/docs/guides/auth/social-login/auth-apple) · [Pacote OAuth Lovable](https://www.npmjs.com/package/@lovable.dev/cloud-auth-js).

## 5. Telefone e SMS OTP

O código usa Supabase Auth `signInWithOtp({ phone })` e `verifyOtp({ type: "sms" })`. O número é normalizado para E.164, mas o SMS **não funcionará** até que um provedor de envio esteja habilitado e configurado.

1. Escolha o provedor de SMS e abra a conta empresarial correspondente.
2. Configure no painel de autenticação os dados de conta, token, origem/remetente e template exigidos pelo provedor.
3. Guarde os segredos no painel seguro do Supabase/Lovable — nunca no cliente web.
4. Configure limites de envio, CAPTCHA quando disponível, orçamento de mensagens e monitoramento contra abuso.
5. Teste envio, reenvio, código inválido, código expirado, números com DDD e números internacionais.

SMS é um serviço pago por mensagem em muitos provedores; confira custo, cobertura no Brasil e regras de remetente antes de ativar.

Referência: [Supabase — Phone Login](https://supabase.com/docs/guides/auth/phone-login).

## 6. Segurança de contas e papéis

- Cadastros públicos são de clientes. Não atribua papel `admin` no navegador nem por `user_metadata`.
- A role administrativa permanece em `public.user_roles`, com RLS e função de verificação no banco.
- Não vincule automaticamente contas porque duas identidades têm o mesmo e-mail.
- Não disponibilize a chave `service_role`/secret no browser.
- Clientes só devem ler seu perfil e suas solicitações. A confirmação de orçamento é uma ação administrativa.
- Uma solicitação enviada inicia como `pending`; ela não representa reserva confirmada nem pagamento.
- Não remova ou relaxe as políticas RLS para "fazer a tela funcionar".

## 7. Verificação antes de publicar

- [ ] E-mail: cadastro, confirmação, login, link mágico e recuperação.
- [ ] Google: consentimento, callback e retorno à conta.
- [ ] Apple: login com Apple ID em Safari/iPhone e desktop.
- [ ] SMS: envio real, verificação, reenvio e limites.
- [ ] Cliente A não consegue consultar perfil ou solicitações do Cliente B.
- [ ] Cliente não consegue editar catálogo, serviços, bloqueios ou estado da reserva.
- [ ] Administrador consegue gerenciar produtos, serviços, datas e solicitações.
- [ ] Datas bloqueadas e horários confirmados são rejeitados pelo banco, não só pela interface.
- [ ] Testes de 360 px, 390 px, tablet e desktop.
- [ ] Lint, testes e build passaram no GitHub Actions.
- [ ] Versão de preview verificada antes de qualquer publicação.
