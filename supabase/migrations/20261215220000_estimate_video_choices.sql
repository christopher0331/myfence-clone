-- Fence style and how-found answers for backyard estimate videos.
--
-- NOT APPLIED by this pull request. Apply it to the website Supabase project
-- after 20261215210000_estimate_videos.sql. Uploads that save a style will
-- fail closed until this column exists. Do not run it against the CRM project.
-- These values stay on the private video row and in the CRM lead note.
-- They are not written into the public gallery.

alter table public.estimate_videos
  add column if not exists fence_style text,
  add column if not exists how_found text,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists zip text;
