# Validação técnica — FestDecor

Última execução completa aprovada: **24/12/2026**

Commit validado: `2ee8b4d2c80f8995ec7862561a20a84601a5e103`

[GitHub Actions — execução #126](https://github.com/danielvianamoreira49-hash/Landing-Page-/actions/runs/51649946179)

## Resultado

- Instalação reproduzível via Bun (`bun install --frozen-lockfile`): aprovada.
- Prettier (`bun run format:check`): aprovado.
- ESLint: 0 erros e 8 avisos não bloqueantes de React Fast Refresh.
- Vitest: 4 arquivos e 27 testes aprovados.
- Build de produção: cliente, SSR e Nitro (preset Node) aprovados.

## Cobertura dos testes

- Normalização de telefone para E.164 e validação de OTP SMS com seis dígitos.
- Datas/horários válidos, limites de convidados e telefone/e-mail obrigatórios.
- Detecção de sobreposição e permissão de horários adjacentes.
- Mensagens de erro de reserva sem expor detalhes internos do banco.
- Fuso horário de São Paulo e rótulos de status em português.
- Caminhos seguros de retorno pós-login.
- Interface de cadastro com consentimento de termos, login social direto via Supabase, SMS OTP e login por e-mail/senha.

## Refatoração sem dependência do construtor anterior

- OAuth social usa `supabase.auth.signInWithOAuth` diretamente.
- Sessões usam `localStorage` padrão no navegador; SSR não tenta persistir sessão no servidor.
- Removidos pacotes de autenticação/build, storage de preview, telemetria e metadados exclusivos da plataforma anterior.
- Vite + TanStack Start + Nitro constroem para Node; `vercel.json` registra o framework.
- `.env.example` usa variáveis genéricas de Supabase e não contém valores reais.

## Limites de validação

- CI compila/testa código, mas não substitui teste visual em navegador ou teste ponta a ponta com usuários reais.
- Um projeto Supabase independente ainda precisa ser criado e configurado; nenhum banco foi criado ou alterado nesta refatoração.
- Nenhuma conta, reserva, serviço ou produto do backend anterior foi migrado.
- A migration `0002_confirmed_booking_exclusion` ainda precisa ser aplicada e confirmada no novo banco.
- SMTP, Google, Apple e SMS precisam de credenciais reais e testes nos respectivos provedores.
- O isolamento entre duas contas reais ainda precisa ser verificado no novo backend.
- Vercel ainda não está conectado e o domínio não foi publicado por esta branch.

## Próximos passos

Consulte [AUTH_PROVIDER_SETUP.md](./AUTH_PROVIDER_SETUP.md) para a sequência de criação do banco, migrations, callbacks e provedores. A auditoria histórica do backend antigo foi preservada e identificada como tal em [BACKEND_AUDIT.md](./BACKEND_AUDIT.md).
