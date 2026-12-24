# Validação técnica — FestDecor

Última execução completa: **24/12/2026**

Commit validado: `bb0fad70c4ef37e6da257ef14fd7b5a963ca8d28`

[GitHub Actions — execução #71](https://github.com/danielvianamoreira49-hash/Landing-Page-/actions/runs/51646864478)

## Resultado dos testes

- Instalação via Bun: aprovada.
- Prettier (`bun run format:check`): aprovado.
- ESLint: 0 erros e 8 avisos não bloqueantes de Fast Refresh.
- Vitest: 3 arquivos e 22 testes aprovados.
- Build de produção: cliente, SSR e Nitro aprovados.

O workflow usa permissões de conteúdo somente leitura e não altera automaticamente arquivos da branch.

## Cobertura adicionada nesta revisão

- Validação de telefone E.164 e código SMS de seis dígitos.
- Rejeição de datas e horários impossíveis.
- Detecção de sobreposição de horários e permissão de intervalos adjacentes.
- Mensagens de falha de reserva sem expor detalhes internos do banco.
- Formatação de datas no fuso de São Paulo.
- Páginas de Termos e Privacidade e consentimento no cadastro.

## Limites que permanecem

- A constraint adicional da migration `0002_confirmed_booking_exclusion` ainda não foi confirmada no banco remoto.
- Google, Apple, SMS e SMTP ainda exigem credenciais reais e testes.
- Cadastro, confirmação, recuperação de senha e OAuth ainda precisam de teste ponta a ponta.
- O isolamento entre duas contas reais ainda não foi testado.
- A nova versão ainda não foi publicada no domínio de produção.

A auditoria do banco está em [BACKEND_AUDIT.md](./BACKEND_AUDIT.md).

O roteiro de credenciais e callbacks está em [AUTH_PROVIDER_SETUP.md](./AUTH_PROVIDER_SETUP.md).
