-- ============================================================================
-- PocketBuddy Multi-Device Encrypted Cloud Sync Schema (Supabase Postgres)
-- ============================================================================
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> New Query -> Run.
--
-- Security Architecture:
--   1. Row-Level Security (RLS) strictly isolates every user to their own row
--      (auth.uid() = user_id). Nobody else can read, edit, or delete your data.
--   2. Sensitive profile details (email, phone, age) and notification-card
--      metadata (bank names, nicknames, last-4 digits) are encrypted CLIENT-SIDE
--      using Web Crypto AES-256-GCM BEFORE reaching Postgres and stored inside
--      `encrypted_vault`.
--   3. PocketBuddy NEVER stores bank logins, credentials, or full card numbers.
-- ============================================================================

create table if not exists public.pocketbuddy_vaults (
  user_id uuid primary key references auth.users (id) on delete cascade,
  budget_state jsonb not null default '{}'::jsonb,
  encrypted_vault jsonb,
  client_updated_at bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security
alter table public.pocketbuddy_vaults enable row level security;

-- Drop existing policies if re-running this script safely
drop policy if exists "Users read own vault" on public.pocketbuddy_vaults;
drop policy if exists "Users insert own vault" on public.pocketbuddy_vaults;
drop policy if exists "Users update own vault" on public.pocketbuddy_vaults;
drop policy if exists "Users delete own vault" on public.pocketbuddy_vaults;

-- Strict per-user RLS policies
create policy "Users read own vault"
  on public.pocketbuddy_vaults
  for select
  using (auth.uid() = user_id);

create policy "Users insert own vault"
  on public.pocketbuddy_vaults
  for insert
  with check (auth.uid() = user_id);

create policy "Users update own vault"
  on public.pocketbuddy_vaults
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete own vault"
  on public.pocketbuddy_vaults
  for delete
  using (auth.uid() = user_id);

-- Automatic server updated_at timestamp trigger
create or replace function public.pocketbuddy_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_pocketbuddy_vaults_updated_at on public.pocketbuddy_vaults;
create trigger trg_pocketbuddy_vaults_updated_at
  before update on public.pocketbuddy_vaults
  for each row
  execute function public.pocketbuddy_touch_updated_at();

-- Enable Realtime so changes sync instantly across phone, tablet, and laptop
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'pocketbuddy_vaults'
  ) then
    alter publication supabase_realtime add table public.pocketbuddy_vaults;
  end if;
end $$;
