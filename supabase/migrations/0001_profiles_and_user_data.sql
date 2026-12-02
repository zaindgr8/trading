-- PSX Copilot — Supabase database setup (0001)
--
-- HOW TO RUN: Supabase Dashboard -> SQL Editor -> New query -> paste this
-- whole file -> Run. Do NOT run it through the app or any API — the tables
-- are created once, by the site owner, in the dashboard.
-- Project: the PSX Copilot ("trading") Supabase project only. This is NOT
-- the Sixty / AFH Supabase project — do not run this there.
--
-- What this creates:
--   profiles      — one row per user, created/updated on sign-up AND sign-in
--   user_holdings — the user's portfolio holdings (saved from the tracker)
--   paper_trades  — the user's paper-trade history (simulation only)
--   auth_events   — one row per sign-up and per sign-in, per user
-- All tables have Row Level Security: a user can only read/write their OWN
-- rows. A trigger creates the profile row automatically whenever a new
-- auth.users row appears, so a profile always exists even if the app-side
-- insert is ever missed.

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  last_sign_in_at timestamptz,
  sign_in_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------- user_holdings ----------
create table if not exists public.user_holdings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ticker text not null,
  quantity numeric not null,
  buy_price numeric not null,
  created_at timestamptz not null default now(),
  unique (user_id, ticker)
);

alter table public.user_holdings enable row level security;

drop policy if exists "Users can manage their own holdings" on public.user_holdings;
create policy "Users can manage their own holdings"
  on public.user_holdings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------- paper_trades ----------
create table if not exists public.paper_trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ticker text not null,
  side text not null check (side in ('buy', 'sell')),
  quantity numeric not null,
  price numeric not null,
  created_at timestamptz not null default now()
);

alter table public.paper_trades enable row level security;

drop policy if exists "Users can manage their own paper trades" on public.paper_trades;
create policy "Users can manage their own paper trades"
  on public.paper_trades for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------- auth_events (sign-up / sign-in history) ----------
create table if not exists public.auth_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text,
  event text not null check (event in ('sign_up', 'sign_in')),
  created_at timestamptz not null default now()
);

alter table public.auth_events enable row level security;

drop policy if exists "Users can view their own auth events" on public.auth_events;
create policy "Users can view their own auth events"
  on public.auth_events for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own auth events" on public.auth_events;
create policy "Users can insert their own auth events"
  on public.auth_events for insert
  with check (auth.uid() = user_id);

-- ---------- trigger: auto-create a profile on sign-up ----------
-- Runs whenever a new row appears in auth.users (i.e. on every sign-up,
-- however the user signed up). SECURITY DEFINER so it can write to
-- public.profiles regardless of RLS.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
