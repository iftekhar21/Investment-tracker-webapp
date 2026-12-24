-- Run once in Supabase SQL Editor
create table if not exists public.business_deals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  item text not null, party text, quantity numeric default 1,
  buy_price numeric not null default 0, sell_price numeric,
  expenses numeric not null default 0, status text not null default 'open',
  bought_on date default current_date, sold_on date, due_date date, notes text,
  created_at timestamptz default now()
);
create table if not exists public.cashflow_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind text not null check(kind in ('income','expense')),
  category text not null, amount numeric not null, entry_on date default current_date, notes text,
  created_at timestamptz default now()
);
grant select,insert,update,delete on public.business_deals, public.cashflow_entries to authenticated;
alter table public.business_deals enable row level security;
alter table public.cashflow_entries enable row level security;
drop policy if exists "own deals" on public.business_deals;
create policy "own deals" on public.business_deals for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists "own cashflow" on public.cashflow_entries;
create policy "own cashflow" on public.cashflow_entries for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
