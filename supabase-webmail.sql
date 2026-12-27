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
using (lower(coalesce(auth.jwt()->>'email','')) = 'info@everestjapanese.com.np');
-- Sending is performed by the Edge Function using the service role key.
