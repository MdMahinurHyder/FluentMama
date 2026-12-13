-- Run this in Supabase: SQL Editor -> New query -> paste -> Run.
-- (It is safe to run again. It also keeps the earlier "profiles" table.)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text, full_name text, english_level text, speaking_confidence int, goal text, daily_minutes int,
  hobbies text[] default '{}', onboarding_completed boolean not null default false, created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='profiles' and policyname='Users read own profile') then
    create policy "Users read own profile" on public.profiles for select using (auth.uid() = id); end if;
  if not exists (select 1 from pg_policies where tablename='profiles' and policyname='Users insert own profile') then
    create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id); end if;
  if not exists (select 1 from pg_policies where tablename='profiles' and policyname='Users update own profile') then
    create policy "Users update own profile" on public.profiles for update using (auth.uid() = id); end if;
end $$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'))
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Learning Arena: one progress row per learner
create table if not exists public.arena_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  level_idx int not null default 1, level_xp int not null default 0, total_xp int not null default 0,
  streak_days int not null default 0, last_active_date date,
  daily_date date, daily_xp int not null default 0, games_today int not null default 0, plays jsonb not null default '{}'::jsonb,
  acc_correct int not null default 0, acc_total int not null default 0, updated_at timestamptz not null default now()
);
-- Learning Arena: every finished round is a record
create table if not exists public.game_rounds (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null, level_idx int not null, correct int not null, total int not null, xp int not null, seconds numeric,
  created_at timestamptz not null default now()
);
-- Mistakes from the Arena and the AI Coach, with the reason why
create table if not exists public.mistakes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  source text not null, topic text not null, wrong_text text not null, correct_text text not null,
  reason_en text not null, reason_bn text not null default '', created_at timestamptz not null default now()
);
create index if not exists mistakes_user_idx on public.mistakes (user_id, created_at desc);
create index if not exists rounds_user_idx on public.game_rounds (user_id, created_at desc);

alter table public.arena_progress enable row level security;
alter table public.game_rounds enable row level security;
alter table public.mistakes enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='arena_progress' and policyname='own progress') then
    create policy "own progress" on public.arena_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id); end if;
  if not exists (select 1 from pg_policies where tablename='game_rounds' and policyname='own rounds') then
    create policy "own rounds" on public.game_rounds for all using (auth.uid() = user_id) with check (auth.uid() = user_id); end if;
  if not exists (select 1 from pg_policies where tablename='mistakes' and policyname='own mistakes') then
    create policy "own mistakes" on public.mistakes for all using (auth.uid() = user_id) with check (auth.uid() = user_id); end if;
end $$;
