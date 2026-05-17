-- ============================================================
-- Soulmate AI — Supabase Setup
-- Run this in the Supabase Dashboard → SQL Editor
-- ============================================================


-- ─────────────────────────────────────────────
-- 1. Storage buckets
-- ─────────────────────────────────────────────
-- Create via Dashboard: Storage → New bucket
--   Name: face-photos   Public: OFF
--   Name: space-photos  Public: OFF
--
-- Or via SQL:
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('face-photos',  'face-photos',  false),
  ('space-photos', 'space-photos', false)
ON CONFLICT (id) DO NOTHING;


-- ─────────────────────────────────────────────
-- 2. Storage RLS policies
--    Allow the service role (used in /api routes) to
--    read, write, and generate signed URLs for both buckets.
--    The anon key has no direct access — all uploads go
--    through signed URLs generated server-side.
-- ─────────────────────────────────────────────

-- face-photos: service role full access
CREATE POLICY "Service role can manage face-photos"
  ON storage.objects FOR ALL
  TO service_role
  USING (bucket_id = 'face-photos')
  WITH CHECK (bucket_id = 'face-photos');

-- space-photos: service role full access
CREATE POLICY "Service role can manage space-photos"
  ON storage.objects FOR ALL
  TO service_role
  USING (bucket_id = 'space-photos')
  WITH CHECK (bucket_id = 'space-photos');


-- ─────────────────────────────────────────────
-- 3. users table
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  face_photo_url   text        NOT NULL,
  space_photo_url  text        NOT NULL,
  ai_profile       text,
  lifestyle_tags   text[]      NOT NULL DEFAULT '{}',
  is_confirmed     boolean     NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now()
);

-- RLS: allow service role full access; anon can only read confirmed profiles
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on users"
  ON public.users FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon can read confirmed users"
  ON public.users FOR SELECT
  TO anon
  USING (is_confirmed = true);

-- Authenticated users can update their own record (e.g. editing ai_profile)
CREATE POLICY "Users can update their own record"
  ON public.users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);


-- ─────────────────────────────────────────────
-- 4. groups table
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.groups (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_ids       uuid[]      NOT NULL DEFAULT '{}',
  shared_tags      text[]      NOT NULL DEFAULT '{}',
  suggested_scene  text        NOT NULL,
  scene_description text       NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on groups"
  ON public.groups FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon can read groups"
  ON public.groups FOR SELECT
  TO anon
  USING (true);


-- ─────────────────────────────────────────────
-- 5. group_messages table
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.group_messages (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id   uuid        NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id    uuid        NOT NULL,
  message    text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS group_messages_group_id_idx ON public.group_messages(group_id, created_at);

ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on group_messages"
  ON public.group_messages FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon can read group_messages"
  ON public.group_messages FOR SELECT
  TO anon
  USING (true);
