-- FestDecor: manual administrator assignment template.
-- Run only in Neon branch "festdecor-preview" after the responsible owner
-- has created and verified her own Neon Auth account.
-- Replace the email below with the exact verified owner email before running.
-- Never run this against the production branch without an approved release.

DO $$
DECLARE
  owner_user_id uuid;
  owner_email text := 'EMAIL_VERIFICADO_DA_RESPONSAVEL';
BEGIN
  SELECT id
    INTO owner_user_id
  FROM neon_auth."user"
  WHERE lower(email) = lower(owner_email)
  LIMIT 1;

  IF owner_user_id IS NULL THEN
    RAISE EXCEPTION 'Conta não encontrada em neon_auth.user. Crie e verifique a conta antes de conceder admin.';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (owner_user_id, 'admin'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;
END
$$;

-- Verify the result (the row should show role=admin):
-- SELECT u.email, r.role
-- FROM public.user_roles r
-- JOIN neon_auth."user" u ON u.id = r.user_id
-- WHERE r.role = 'admin';
