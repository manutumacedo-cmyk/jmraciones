-- ============================================================================
-- Migration 015: publicación en Instagram y Facebook desde la propia web
--
-- social_posts: lo que hay que publicar y en qué quedó.
-- social_connection: la conexión con Meta. El token va cifrado con una clave
--   que sale de META_APP_SECRET, así que leer la base no alcanza para usarlo.
-- Nada de esto se ve desde el navegador: solo entra el servidor.
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE TABLE IF NOT EXISTS public.social_posts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  network TEXT NOT NULL CHECK (network IN ('instagram', 'facebook')),
  kind TEXT NOT NULL CHECK (kind IN ('photos', 'reel', 'story')),
  caption TEXT NOT NULL DEFAULT '',
  media JSONB NOT NULL CHECK (
    jsonb_typeof(media) = 'array' AND jsonb_array_length(media) BETWEEN 1 AND 10
  ),
  scheduled_at TIMESTAMPTZ NOT NULL,
  -- draft: borrador · scheduled: espera su hora · processing: Meta lo prepara ·
  -- publishing: se mandó publicar · published: salió · failed: no salió ·
  -- check: no se sabe si salió, hay que mirarlo a mano (nunca se reintenta)
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'scheduled', 'processing', 'publishing', 'published', 'failed', 'check')
  ),
  container_id TEXT,
  external_id TEXT,
  permalink TEXT,
  error TEXT,
  attempts INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_posts_due ON public.social_posts (status, scheduled_at);

CREATE TABLE IF NOT EXISTS public.social_connection (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  page_id TEXT,
  page_name TEXT,
  page_token_encrypted TEXT,
  ig_user_id TEXT,
  ig_username TEXT,
  connected_at TIMESTAMPTZ,
  data_access_expires_at TIMESTAMPTZ,
  needs_reconnect BOOLEAN NOT NULL DEFAULT false,
  -- Contraseña que usa el reloj de la base para llamar a /api/social/run
  run_secret TEXT NOT NULL DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
INSERT INTO public.social_connection (id) VALUES (1) ON CONFLICT DO NOTHING;

ALTER TABLE public.social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_connection ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.social_posts, public.social_connection FROM anon, authenticated;
GRANT ALL ON public.social_posts, public.social_connection TO service_role;

-- Reserva las que ya tienen que salir. SKIP LOCKED + locked_until: dos llamadas
-- a la vez nunca agarran la misma.
CREATE OR REPLACE FUNCTION public.claim_social_posts(max_posts INT DEFAULT 2)
RETURNS SETOF public.social_posts
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  -- Se cortó justo al publicar: no se sabe si salió. No se reintenta.
  UPDATE public.social_posts
     SET status = 'check', updated_at = now(),
         error = 'Se cortó al publicar. Mirá en la red si salió antes de volver a programarla.'
   WHERE status = 'publishing' AND locked_until < now();

  -- Más de 12 horas tarde (por ejemplo, la conexión estuvo caída): no publicar
  -- todo junto a destiempo.
  UPDATE public.social_posts
     SET status = 'failed', updated_at = now(),
         error = coalesce(error || ' · ', '') || 'Pasaron más de 12 horas de su horario.'
   WHERE status IN ('scheduled', 'processing')
     AND scheduled_at < now() - interval '12 hours'
     AND (locked_until IS NULL OR locked_until < now());

  RETURN QUERY
  UPDATE public.social_posts p
     SET locked_until = now() + interval '3 minutes', updated_at = now()
   WHERE p.id IN (
     SELECT s.id FROM public.social_posts s
      WHERE s.status IN ('scheduled', 'processing')
        AND s.scheduled_at <= now()
        AND (s.locked_until IS NULL OR s.locked_until < now())
      ORDER BY s.scheduled_at
      LIMIT max_posts
      FOR UPDATE SKIP LOCKED
   )
  RETURNING p.*;
END $$;
REVOKE ALL ON FUNCTION public.claim_social_posts(INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_social_posts(INT) TO service_role;

-- El reloj: cada 5 minutos, y solo si hay algo para publicar, avisa a la web.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION private.social_tick()
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE c public.social_connection;
BEGIN
  SELECT * INTO c FROM public.social_connection WHERE id = 1;
  IF c.page_token_encrypted IS NULL OR c.needs_reconnect THEN RETURN; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.social_posts
     WHERE status IN ('scheduled', 'processing', 'publishing') AND scheduled_at <= now()
  ) THEN RETURN; END IF;
  PERFORM net.http_post(
    url := 'https://jmraciones.vercel.app/api/social/run',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-run-secret', c.run_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
END $$;
REVOKE ALL ON FUNCTION private.social_tick() FROM PUBLIC, anon, authenticated;

SELECT cron.schedule('publicar-redes', '*/5 * * * *', 'SELECT private.social_tick()');

COMMIT;
