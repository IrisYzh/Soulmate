-- Migration: add custom_tags column to users table
-- Run this in Supabase Dashboard → SQL Editor

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS custom_tags text[] NOT NULL DEFAULT '{}';
