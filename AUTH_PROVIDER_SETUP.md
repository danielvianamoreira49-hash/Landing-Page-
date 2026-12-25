# Configuração histórica Supabase — substituída por Neon Free

> O código atual em `festdecor-transfer` usa Neon Managed Better Auth, Neon Data API e Neon Object Storage. O arquivo `NEON_MIGRATION.md` registra o estado atualizado. As instruções abaixo são históricas e não devem ser usadas para provisionar o ambiente atual.

As migrations antigas em `drizzle/migrations` dependem de objetos Supabase (`auth.users`, `storage.objects`) e não podem ser aplicadas na Neon. O SQL Neon reproduzível está em `database/neon/0001_festdecor_schema.sql`.

## Regras de segurança preservadas

- O cadastro público cria apenas clientes.
- A role `admin` é concedida manualmente à conta da responsável após validação.
- Não há promoção automática do primeiro usuário.
- Clientes consultam e atualizam apenas seu próprio perfil e consultam apenas suas solicitações.
- Somente admin gerencia catálogo, serviços, bloqueios e status dos pedidos.
- Pedidos começam pendentes; só a FestDecor confirma.

## Migração de identidade

- Neon Managed Better Auth guarda usuários em `neon_auth.user`, não em `auth.users`.
- O adaptador Supabase-compatible do SDK Neon preserva a maior parte das chamadas de Auth e consultas PostgREST.
- Hashes de senha Supabase não são portáveis; usuários antigos precisarão criar uma nova conta ou entrar por OAuth.
- Login SMS/telefone foi removido.
- Recuperação de senha usa Email OTP.
- Google compartilhado serve apenas para desenvolvimento; produção precisa de OAuth client próprio.
- O SMTP compartilhado é para teste; produção exige SMTP próprio e verificação de e-mail.

## Hospedagem

O projeto Netlify Free `festdecor-vianas` existe, mas ainda precisa ser ligado ao repositório GitHub. O `netlify.toml` contém os endpoints públicos Neon para o build. Nenhuma publicação foi iniciada.
