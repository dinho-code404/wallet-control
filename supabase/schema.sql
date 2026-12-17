-- Hamyon — Supabase schema
-- Supabase Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Creates the per-user sync table with Row Level Security so every user
-- can only read/write their own row. Also enables Realtime for live sync.

create table if not exists public.user_finance (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_finance enable row level security;

-- New Supabase projects do not auto-grant Data API access; grant explicitly.
-- (App uses authenticated users only; anon gets nothing.)
grant select, insert, update, delete on public.user_finance to authenticated;

drop policy if exists "user_finance_select_own" on public.user_finance;
create policy "user_finance_select_own"
  on public.user_finance for select
  using (auth.uid() = user_id);

drop policy if exists "user_finance_insert_own" on public.user_finance;
create policy "user_finance_insert_own"
  on public.user_finance for insert
  with check (auth.uid() = user_id);

drop policy if exists "user_finance_update_own" on public.user_finance;
create policy "user_finance_update_own"
  on public.user_finance for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_finance_delete_own" on public.user_finance;
create policy "user_finance_delete_own"
  on public.user_finance for delete
  using (auth.uid() = user_id);

-- Realtime live-sync (safe to re-run)
do $$
begin
  alter publication supabase_realtime add table public.user_finance;
exception
  when duplicate_object then null;
end $$;

-- Admin panel: one designated account may READ every user's row.
-- Create that user in Authentication -> Users with this exact email.
drop policy if exists "user_finance_select_admin" on public.user_finance;
create policy "user_finance_select_admin"
  on public.user_finance for select
  using ((auth.jwt() ->> 'email') = 'net-4dmin0o0@hamyon.internal');
