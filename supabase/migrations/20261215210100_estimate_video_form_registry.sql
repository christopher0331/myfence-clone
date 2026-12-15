-- Form registry row for the contact-page backyard video.
-- Depends on public.form_registry from 20260615130000_form_registry.sql.
-- NOT APPLIED by this pull request.

insert into public.form_registry
  (form_id, site, form_type, page_category, page_path, page_url, description)
values
  (
    'myfence:contact-video-estimate',
    'myfence',
    'contact',
    'named_form',
    '/contact',
    'https://myfence.com/contact',
    'Contact page backyard video estimate'
  )
on conflict (form_id) do update set
  site = excluded.site,
  form_type = excluded.form_type,
  page_category = excluded.page_category,
  page_path = excluded.page_path,
  page_url = excluded.page_url,
  description = excluded.description,
  updated_at = now();
