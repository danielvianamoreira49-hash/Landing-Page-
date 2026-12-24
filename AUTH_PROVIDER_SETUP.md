# Configuração histórica Supabase — substituída pelo plano Neon Free

> **Aviso de estado (24/12/2026):** este arquivo descreve a implementação e a configuração planejadas para Supabase antes de a conta Neon Free ser conectada. Não use as instruções abaixo para configurar o novo ambiente. O projeto Neon `FestDecor`, a branch de prévia `festdecor-preview`, Managed Better Auth, Data API e bucket `product-images` já foram provisionados. O código, as tabelas de aplicação e a hospedagem ainda não foram migrados/validados. A documentação atual e as etapas corretas estão em [NEON_MIGRATION.md](./NEON_MIGRATION.md).

**Nenhuma credencial está armazenada neste repositório.** Nunca cole senhas, chaves privadas, tokens de autenticação, credenciais S3 ou connection strings privilegiadas em mensagens, issues ou arquivos versionados.

## Histórico

O código da branch foi originalmente preparado para usar Supabase Auth/PostgreSQL diretamente, sem o broker OAuth do construtor visual anterior. A organização Supabase Free atingiu o limite de dois projetos ativos; o usuário decidiu não contratar o plano Pro. Por isso, a arquitetura foi alterada para Neon Free + Netlify Free, em ambiente de prévia isolado.

As migrations Supabase em `drizzle/migrations` são referência de regras de negócio, não scripts prontos para executar no Neon. Elas referenciam `auth.users`, `storage.objects` e mecanismos de bootstrap específicos do Supabase. Precisam ser convertidas e revisadas antes de qualquer execução.

## Regras que devem ser preservadas durante a migração

- Cadastro público cria apenas clientes.
- O papel administrativo é concedido manualmente à conta da responsável após validar seu ID/e-mail; nunca promover automaticamente o primeiro visitante.
- Clientes podem consultar apenas seu próprio perfil e solicitações.
- Clientes não podem alterar produtos, serviços, bloqueios ou status das solicitações.
- Uma solicitação começa como `pending`; não é reserva confirmada nem pagamento.
- Datas bloqueadas e horários confirmados sobrepostos devem ser recusados pelo banco.
- Não relaxar RLS para contornar falhas de interface.

## Autenticação Neon

- O usuário gerenciado fica em `neon_auth.user`, e não em `auth.users`.
- O SDK oficial `@neon/neon-js/supabase` preserva a maior parte das chamadas Supabase de Auth e PostgREST.
- Hashes de senha de contas Supabase não são portáveis; clientes precisarão criar uma conta nova ou autenticar por OAuth.
- O caminho Managed Better Auth não oferece o fluxo atual phone-first/SMS.
- `updateUser()` no adaptador gerenciado não substitui o fluxo de redefinição de senha.
- Google compartilhado é apenas desenvolvimento; produção exige OAuth Client próprio. Apple exige credenciais próprias.
- Para produção, configurar SMTP próprio e verificação de e-mail, testar domínios confiáveis e desabilitar localhost.

## Hospedagem

O projeto Netlify `festdecor-vianas` foi criado no time Free, separado de `jf-transfer-executivo`. Ainda falta conectar o repositório GitHub, gravar a variável pública `VITE_NEON_URL` no contexto de prévia (a operação via integração retornou HTTP 403) e iniciar/validar o primeiro deploy. Não usar produção até que a migração e os testes estejam concluídos.
