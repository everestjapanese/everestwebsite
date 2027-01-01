-- Everest Webmail: run in Supabase Dashboard > SQL Editor
create table if not exists public.emails (
  id uuid primary key default gen_random_uuid(),
  from_email text not null,
  to_email text not null,
  subject text not null default '',
  body text not null default '',
  folder text not null check (folder in ('inbox','sent')),
  received_at timestamptz not null default now(),
  resend_id text
);
alter table public.emails enable row level security;
drop policy if exists "Everest admin can read webmail" on public.emails;
create policy "Everest admin can read webmail"
on public.emails for select to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = 'everestwaling@gmail.com');
-- Sending is performed by the Edge Function using the service role key.

-- Gmail API inbox sync: OAuth credentials/tokens stay server-side only.
-- The Edge Function uses the Supabase service role; no browser policy is granted.
alter table public.emails add column if not exists gmail_message_id text;
drop index if exists public.emails_gmail_message_id_uidx;
create unique index if not exists emails_gmail_message_id_uidx
  on public.emails (gmail_message_id);

create table if not exists public.gmail_oauth_tokens (
  id integer primary key check (id = 1),
  email text not null,
  refresh_token text not null,
  updated_at timestamptz not null default now()
);
alter table public.gmail_oauth_tokens enable row level security;
revoke all on public.gmail_oauth_tokens from anon, authenticated;

create table if not exists public.gmail_oauth_states (
  state text primary key,
  created_at timestamptz not null default now()
);
alter table public.gmail_oauth_states enable row level security;
revoke all on public.gmail_oauth_states from anon, authenticated;
