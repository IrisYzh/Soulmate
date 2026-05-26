-- Migration: split "matched" from "joined" for circles.
-- Run this in the Supabase Dashboard → SQL Editor.
--
--   groups.member_ids  → the algorithmically-suggested composition (matched)
--   groups.joined_ids  → subset of member_ids who explicitly clicked Join
--
-- explore > circles  shows circles where user is in member_ids but NOT joined_ids
-- group lobby        shows circles where user is in joined_ids
--
-- After running this, existing circles will have joined_ids = '{}' — i.e. no
-- one has explicitly joined them yet. If you want to preserve the old
-- "everyone in member_ids is joined" semantics for existing rows, run this
-- second statement too:
--
--   UPDATE public.groups SET joined_ids = member_ids;
--
-- For a clean slate, instead run:
--
--   DELETE FROM public.groups;

ALTER TABLE public.groups
  ADD COLUMN IF NOT EXISTS joined_ids uuid[] NOT NULL DEFAULT '{}';
