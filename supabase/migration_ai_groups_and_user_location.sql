-- Migration: AI group generation + user location
-- Run this in the Supabase Dashboard → SQL Editor
--
-- Adds the fields needed so the Sphere UI can drop all hardcoded strings:
--   users:  display_name, city, age
--   groups: title (AI-generated), meeting_at (real countdown source)
--
-- After running this, re-seed the demo users (POST /api/seed) so their new
-- city/age/display_name columns get populated. Any existing real users will
-- need to set their city/age via a future Edit Profile flow.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS display_name text,
  ADD COLUMN IF NOT EXISTS city         text,
  ADD COLUMN IF NOT EXISTS age          int;

ALTER TABLE public.groups
  ADD COLUMN IF NOT EXISTS title      text,
  ADD COLUMN IF NOT EXISTS meeting_at timestamptz;
