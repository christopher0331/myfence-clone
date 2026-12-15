-- Private backyard estimate videos for the contact page.
--
-- NOT APPLIED by this pull request. Apply it to the website Supabase project
-- (the project this site already uses, ref tlsayvwmcqnmdoairbeb) before uploads
-- can succeed. Do not run it against the CRM project.
--
-- The media bot reads completed-job photos from the CRM content-feed
-- (crew-job-photos and estimate_photos) and writes serviceAreaPhotos.json.
-- This bucket is a different project and a different name, so those videos
-- cannot enter the public gallery. The CRM job-videos bucket is only for
-- finished-fence videos that get texted to the customer; do not reuse it here.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'estimate-videos',
  'estimate-videos',
  false,
  209715200,
  array['video/mp4', 'video/quicktime', 'video/webm']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- No anon or authenticated policies. The service role bypasses RLS and is the
-- only writer. A public policy would expose homeowner yards.

create table if not exists public.estimate_videos (
  id uuid primary key,
  created_at timestamptz not null default now(),
  ready_at timestamptz,
  storage_path text not null,
  original_filename text,
  content_type text not null,
  file_size bigint,
  status text not null default 'pending_upload',
  upload_token text not null,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  address text not null,
  note text,
  crm_customer_id uuid,
  email_sent boolean not null default false
);

comment on table public.estimate_videos is
  'Homeowner backyard videos from the contact page. Private. Not a content-feed or gallery source.';

alter table public.estimate_videos enable row level security;

create index if not exists estimate_videos_crm_customer_id_idx
  on public.estimate_videos (crm_customer_id);
