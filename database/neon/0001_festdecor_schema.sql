-- FestDecor application schema for Neon Managed Better Auth + Data API.
-- Apply only to the Neon branch "festdecor-preview".
-- This script is intended for an empty application schema. Do not run on Supabase
-- and do not apply to the Neon production branch until the preview is approved.

BEGIN;

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public TO anonymous, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

CREATE POLICY user_roles_self_read
  ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (_user_id = auth.uid()) AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anonymous;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 120),
  phone text NOT NULL DEFAULT '' CHECK (phone = '' OR phone ~ '^\+[1-9][0-9]{7,14}$'),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

CREATE POLICY profiles_self_select
  ON public.profiles FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY profiles_self_insert
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY profiles_self_update
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL CHECK (char_length(trim(nome)) BETWEEN 1 AND 120),
  categoria text NOT NULL CHECK (char_length(trim(categoria)) BETWEEN 1 AND 40),
  preco numeric(10,2) CHECK (preco IS NULL OR (preco >= 0 AND preco <= 999999)),
  descricao text NOT NULL DEFAULT '' CHECK (char_length(descricao) <= 600),
  link text NOT NULL CHECK (link ~ '^https://'),
  image_path text,
  destaque boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.products TO anonymous, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;

CREATE POLICY products_public_read
  ON public.products FOR SELECT TO anonymous USING (true);

CREATE POLICY products_authenticated_read
  ON public.products FOR SELECT TO authenticated USING (true);

CREATE POLICY products_admin_insert
  ON public.products FOR INSERT TO authenticated
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

CREATE POLICY products_admin_update
  ON public.products FOR UPDATE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

CREATE POLICY products_admin_delete
  ON public.products FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
  kind text NOT NULL DEFAULT 'service' CHECK (kind IN ('service','kit')),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.services TO anonymous;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.services TO authenticated;

CREATE POLICY services_public_read
  ON public.services FOR SELECT TO anonymous USING (active = true);

CREATE POLICY services_authenticated_read
  ON public.services FOR SELECT TO authenticated
  USING (active = true OR public.has_role((SELECT auth.uid()), 'admin'));

CREATE POLICY services_admin_insert
  ON public.services FOR INSERT TO authenticated
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

CREATE POLICY services_admin_update
  ON public.services FOR UPDATE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

CREATE POLICY services_admin_delete
  ON public.services FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

CREATE TABLE public.date_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_date date NOT NULL UNIQUE,
  reason text NOT NULL DEFAULT '' CHECK (char_length(reason) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.date_blocks ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.date_blocks TO authenticated;

CREATE POLICY date_blocks_admin_all
  ON public.date_blocks FOR ALL TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

CREATE TABLE public.booking_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  service_id uuid NOT NULL REFERENCES public.services(id),
  event_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  location text NOT NULL CHECK (char_length(location) BETWEEN 1 AND 300),
  guest_count integer NOT NULL CHECK (guest_count BETWEEN 1 AND 10000),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  contact_name text NOT NULL CHECK (char_length(contact_name) BETWEEN 1 AND 120),
  contact_email text NOT NULL CHECK (
    char_length(contact_email) <= 254 AND
    contact_email ~ '^[^ @]+@[^ @]+\.[^ @]+$'
  ),
  contact_phone text NOT NULL CHECK (contact_phone ~ '^\+[1-9][0-9]{7,14}$'),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','cancelled','completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  status_changed_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  completed_at timestamptz,
  CHECK (end_time > start_time)
);

CREATE INDEX bookings_user_created
  ON public.booking_requests(user_id, created_at DESC, id);
CREATE INDEX bookings_service ON public.booking_requests(service_id);
CREATE INDEX bookings_date_status ON public.booking_requests(event_date, status);

ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.booking_requests TO authenticated;

CREATE POLICY bookings_read_self_or_admin
  ON public.booking_requests FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR
    public.has_role((SELECT auth.uid()), 'admin')
  );

CREATE POLICY bookings_create_self
  ON public.booking_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND status = 'pending');

CREATE POLICY bookings_admin_update
  ON public.booking_requests FOR UPDATE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

CREATE TABLE public.booking_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_request_id uuid NOT NULL
    REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  status text NOT NULL,
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX history_booking
  ON public.booking_status_history(booking_request_id, changed_at);

ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.booking_status_history TO authenticated;

CREATE POLICY history_read_self_or_admin
  ON public.booking_status_history FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.booking_requests b
      WHERE b.id = booking_request_id
        AND (
          b.user_id = (SELECT auth.uid()) OR
          public.has_role((SELECT auth.uid()), 'admin')
        )
    )
  );

CREATE FUNCTION public.validate_booking_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('festdecor_calendar'));
  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NULL OR NEW.user_id <> auth.uid() OR NEW.status <> 'pending' THEN
      RAISE EXCEPTION 'Solicitação deve pertencer ao cliente e iniciar pendente.';
    END IF;
    IF NEW.event_date < (now() AT TIME ZONE 'America/Sao_Paulo')::date THEN
      RAISE EXCEPTION 'Escolha uma data de hoje em diante.';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.services WHERE id = NEW.service_id AND active
    ) THEN
      RAISE EXCEPTION 'Serviço indisponível.';
    END IF;
    IF (
      SELECT count(*) FROM public.booking_requests
      WHERE user_id = auth.uid() AND created_at > now() - interval '1 hour'
    ) >= 5 THEN
      RAISE EXCEPTION 'Limite de solicitações atingido. Tente mais tarde.';
    END IF;
    NEW.created_at = now();
    NEW.confirmed_at = NULL;
    NEW.cancelled_at = NULL;
    NEW.completed_at = NULL;
  ELSE
    IF NOT public.has_role(auth.uid(), 'admin') THEN
      RAISE EXCEPTION 'Acesso restrito ao administrador.';
    END IF;
    IF NEW.user_id <> OLD.user_id THEN
      RAISE EXCEPTION 'Cliente não pode ser alterado.';
    END IF;
    NEW.created_at = OLD.created_at;
    NEW.confirmed_at = OLD.confirmed_at;
    NEW.cancelled_at = OLD.cancelled_at;
    NEW.completed_at = OLD.completed_at;
  END IF;
  IF (TG_OP = 'INSERT' OR NEW.status = 'confirmed')
     AND EXISTS (
       SELECT 1 FROM public.date_blocks WHERE event_date = NEW.event_date
     ) THEN
    RAISE EXCEPTION 'Data bloqueada. Escolha outra data.';
  END IF;
  IF (TG_OP = 'INSERT' OR NEW.status = 'confirmed')
     AND EXISTS (
       SELECT 1 FROM public.booking_requests b
       WHERE b.id <> NEW.id
         AND b.event_date = NEW.event_date
         AND b.status = 'confirmed'
         AND b.start_time < NEW.end_time
         AND b.end_time > NEW.start_time
     ) THEN
    RAISE EXCEPTION 'Horário indisponível. Escolha outro horário.';
  END IF;
  NEW.updated_at = now();
  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.status_changed_at = now();
    IF NEW.status = 'confirmed' THEN
      NEW.confirmed_at = now();
    ELSIF NEW.status = 'cancelled' THEN
      NEW.cancelled_at = now();
    ELSIF NEW.status = 'completed' THEN
      NEW.completed_at = now();
    END IF;
  ELSE
    NEW.status_changed_at = OLD.status_changed_at;
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER validate_booking
  BEFORE INSERT OR UPDATE ON public.booking_requests
  FOR EACH ROW EXECUTE FUNCTION public.validate_booking_request();

CREATE FUNCTION public.audit_booking_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.booking_status_history(booking_request_id, status, changed_by)
    VALUES (NEW.id, NEW.status, auth.uid());
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER audit_booking
  AFTER INSERT OR UPDATE ON public.booking_requests
  FOR EACH ROW EXECUTE FUNCTION public.audit_booking_status();

CREATE FUNCTION public.validate_date_block()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('festdecor_calendar'));
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso restrito ao administrador.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.booking_requests
    WHERE event_date = NEW.event_date AND status = 'confirmed'
  ) THEN
    RAISE EXCEPTION 'Cancele ou remaneje as reservas confirmadas antes de bloquear a data.';
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER validate_block
  BEFORE INSERT OR UPDATE ON public.date_blocks
  FOR EACH ROW EXECUTE FUNCTION public.validate_date_block();

CREATE FUNCTION public.calendar_availability(from_date date, to_date date)
RETURNS TABLE(event_date date, start_time time, end_time time, blocked boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT d.event_date, NULL::time, NULL::time, true
  FROM public.date_blocks d
  WHERE d.event_date BETWEEN from_date AND least(to_date, from_date + 366)
  UNION ALL
  SELECT b.event_date, b.start_time, b.end_time, false
  FROM public.booking_requests b
  WHERE b.status = 'confirmed'
    AND b.event_date BETWEEN from_date AND least(to_date, from_date + 366)
$$;

ALTER TABLE public.booking_requests
  ADD CONSTRAINT confirmed_bookings_no_overlap
  EXCLUDE USING gist (
    tsrange(event_date + start_time, event_date + end_time, '[)') WITH &&
  ) WHERE (status = 'confirmed');

REVOKE ALL ON FUNCTION public.validate_booking_request()
  FROM PUBLIC, anonymous, authenticated;
REVOKE ALL ON FUNCTION public.audit_booking_status()
  FROM PUBLIC, anonymous, authenticated;
REVOKE ALL ON FUNCTION public.validate_date_block()
  FROM PUBLIC, anonymous, authenticated;
REVOKE ALL ON FUNCTION public.calendar_availability(date, date)
  FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calendar_availability(date, date)
  TO anonymous, authenticated;

COMMIT;
