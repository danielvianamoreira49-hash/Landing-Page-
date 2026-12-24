# Validação técnica — FestDecor

Última execução completa: **24/12/2026**  
Commit validado: `bb0fad70c4ef37e6da257ef14fd7b5a963ca8d28`  
[GitHub Actions — execução #71](https://github.com/danielvianamoreira49-hash/Landing-Page-/actions/runs/51646864478)

| Verificação | Resultado |
|---|---|
| Instalação via Bun | Aprovada |
| Prettier (`bun run format:check`) | Aprovado |
| ESLint | Aprovado — 0 erros e 8 avisos não bloqueantes de Fast Refresh |
| Vitest | 3 arquivos, 22 testes aprovados |
| Build de produção | Cliente, SSR e Nitro aprovados |

O workflow usa permissões de conteúdo somente leitura e não altera automaticamente os arquivos do branch.

## Cobertura adicionada nesta revisão

- Validação de telefone E.164 e código SMS de seis dígitos.
- Rejeição de datas e horários impossíveis.
- Detecção de sobreposição de horários ocupados e permissão de horários adjacentes.
- Mensagens de falha de reserva sem expor detalhes internos do banco.
- Formatação de datas no fuso de São Paulo.
- Navegação e cadastro com páginas de Termos e Privacidade.

## Limites que permanecem

Esta validação cobre o código e a compilação, mas não comprova:

- Que a constraint adicional da migration `0002_confirmed_booking_exclusion` esteja aplicada no banco remoto.
- Que Google, Apple, SMS e SMTP estejam configurados com credenciais reais.
- Que o fluxo de cadastro, confirmação de e-mail, recuperação de senha e login social foi testado com contas externas reais.
- Que o painel tenha sido testado com duas contas reais para comprovar isolamento entre clientes.
- Que a nova versão tenha sido publicada no domínio de produção.

A auditoria do banco está em [BACKEND_AUDIT.md](./BACKEND_AUDIT.md). O roteiro de credenciais e callbacks está em [AUTH_PROVIDER_SETUP.md](./AUTH_PROVIDER_SETUP.md).
