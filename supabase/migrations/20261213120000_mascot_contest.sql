-- RaiseTalks Mascot Contest (raisetalks.com/mascot-contest): entries, votes, the gallery view and the artwork bucket.
-- Written for the mascot-contest Edge Function (supabase/functions/mascot-contest), which is the only reader and
-- writer: it uses the service role, and both tables have row-level security with NO policies, so the anon and
-- authenticated roles (the app, the public API) cannot touch them.
--
-- NOT APPLIED. This repo has no migration history of its own (the Supabase project belongs to the app), so do not
-- `supabase db push` from here: run this file through the app repo's migration flow or the SQL editor
-- (docs/mascot-contest.md). It is idempotent: running it twice changes nothing.
--
-- Rollback (after the contest, or to undo): see the block at the end of this file.

-- ---------------------------------------------------------------- entries
create table if not exists public.mascot_entries (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,                       -- the entry's address in its vote link
  status           text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  designer_name    text not null check (char_length(designer_name) between 1 and 100),
  designer_email   text not null check (char_length(designer_email) <= 254),   -- never shown publicly
  country          text not null check (char_length(country) between 1 and 60),
  mascot_name      text not null check (char_length(mascot_name) between 1 and 30),
  personality      text not null check (char_length(personality) between 1 and 140),
  post_url         text not null check (char_length(post_url) <= 500),
  portfolio_url    text check (char_length(portfolio_url) <= 500),
  image_path       text not null unique,                       -- object path in the mascot-contest bucket
  consent_follow   boolean not null default false,
  consent_original boolean not null default false,
  consent_rules    boolean not null default false,
  review_note      text,                                       -- the reviewer's reason, internal
  created_at       timestamptz not null default now(),         -- the tie-break: earlier entry wins
  reviewed_at      timestamptz
);

comment on table public.mascot_entries is 'Mascot Contest entries. Service role only (RLS on, no policies). The gallery shows status = approved through the mascot_gallery view.';

create index if not exists mascot_entries_status_idx on public.mascot_entries (status);
create index if not exists mascot_entries_designer_email_idx on public.mascot_entries (designer_email);

-- ---------------------------------------------------------------- votes
create table if not exists public.mascot_votes (
  id           uuid primary key default gen_random_uuid(),
  entry_id     uuid not null references public.mascot_entries (id) on delete cascade,
  email_hash   text not null unique,     -- peppered SHA-256 of the normalised email: one row, one person. No address is stored.
  token_hash   text,                     -- SHA-256 of the token in the confirmation link
  confirmed_at timestamptz,              -- null until the voter confirms; only confirmed votes count
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.mascot_votes is 'Mascot Contest votes, one per person (email_hash is unique). A vote counts when confirmed_at is set. Service role only (RLS on, no policies).';

create index if not exists mascot_votes_token_hash_idx on public.mascot_votes (token_hash);
create index if not exists mascot_votes_confirmed_entry_idx on public.mascot_votes (entry_id) where confirmed_at is not null;

-- ---------------------------------------------------------------- access: service role only
alter table public.mascot_entries enable row level security;
alter table public.mascot_votes enable row level security;
revoke all on public.mascot_entries from anon, authenticated;
revoke all on public.mascot_votes from anon, authenticated;
grant all on public.mascot_entries to service_role;
grant all on public.mascot_votes to service_role;

-- ---------------------------------------------------------------- gallery: approved entries with confirmed counts
-- security_invoker: the view runs with the caller's rights, so RLS on the tables still shields it from anon.
create or replace view public.mascot_gallery
with (security_invoker = true) as
select
  e.id,
  e.slug,
  e.mascot_name,
  e.personality,
  e.designer_name,
  e.post_url,
  e.image_path,
  e.created_at,
  (select count(*) from public.mascot_votes v where v.entry_id = e.id and v.confirmed_at is not null)::int as votes
from public.mascot_entries e
where e.status = 'approved';

revoke all on public.mascot_gallery from anon, authenticated;
grant select on public.mascot_gallery to service_role;

-- ---------------------------------------------------------------- artwork bucket
-- Public read (the gallery shows the files by URL), 5 MB per file, PNG and JPG only. No storage policies: uploads
-- happen only through signed upload URLs the function issues, so nobody can list or overwrite the bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mascot-contest', 'mascot-contest', true, 5242880, array['image/png', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------- rollback
-- Export what must be kept first (docs/mascot-contest.md, "Final count"), then:
--   drop view if exists public.mascot_gallery;
--   drop table if exists public.mascot_votes;
--   drop table if exists public.mascot_entries;
--   -- empty the bucket in the dashboard (Storage > mascot-contest > select all > delete), then:
--   delete from storage.buckets where id = 'mascot-contest';
