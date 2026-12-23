-- Run in Supabase Dashboard > SQL Editor
create table if not exists public.investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  category text not null check (category in ('mutual_fund','stocks','ipo','business')),
  name text not null,
  amount numeric not null check (amount > 0),
  current_value numeric check (current_value >= 0),
  invested_on date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists investments_user_date_idx on public.investments(user_id, invested_on desc);
alter table public.investments enable row level security;
drop policy if exists "own rows only" on public.investments;
create policy "own rows only" on public.investments
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
