-- Run once in Supabase SQL Editor
alter table public.investments add column if not exists units numeric;
alter table public.investments add column if not exists price numeric; -- NAV / buy price / IPO price
alter table public.investments add column if not exists status text not null default 'active';
alter table public.investments add column if not exists sold_on date;
alter table public.investments add column if not exists sold_value numeric;
alter table public.investments add column if not exists notes text;
alter table public.investments add column if not exists extra jsonb default '{}'::jsonb;

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_target numeric not null default 200000,
  goal_amount numeric not null default 10000000,
  goal_date date default '2030-11-30',
  updated_at timestamptz default now()
);
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  action text not null, details text, created_at timestamptz default now()
);
grant select,insert,update,delete on public.investments, public.user_settings, public.activity_log to authenticated;
alter table public.user_settings enable row level security;
alter table public.activity_log enable row level security;
drop policy if exists "own settings" on public.user_settings;
create policy "own settings" on public.user_settings for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists "own activity" on public.activity_log;
create policy "own activity" on public.activity_log for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
