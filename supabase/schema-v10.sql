-- Run once in Supabase SQL Editor
create table if not exists public.investor_positions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  business_name text not null, partner text, capital numeric not null default 0,
  profit_share_pct numeric, expected_monthly numeric default 0,
  capital_returned numeric not null default 0,
  received numeric not null default 0, status text not null default 'active',
  invested_on date default current_date, exit_date date, notes text,
  created_at timestamptz default now()
);
create table if not exists public.stock_watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  symbol text not null, exchange text default 'NSE', cmp numeric, buy_below numeric, target numeric, stop_loss numeric,
  notes text, created_at timestamptz default now()
);
create table if not exists public.ipo_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  company text not null, lots numeric default 1, lot_size numeric, price numeric,
  blocked numeric default 0, status text not null default 'applied',
  allotted_shares numeric default 0, listing_price numeric,
  applied_on date default current_date, notes text, created_at timestamptz default now()
);
grant select,insert,update,delete on public.investor_positions, public.stock_watchlist, public.ipo_applications to authenticated;
alter table public.investor_positions enable row level security;
alter table public.stock_watchlist enable row level security;
alter table public.ipo_applications enable row level security;
drop policy if exists "own investor" on public.investor_positions;
create policy "own investor" on public.investor_positions for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists "own watchlist" on public.stock_watchlist;
create policy "own watchlist" on public.stock_watchlist for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists "own ipo apps" on public.ipo_applications;
create policy "own ipo apps" on public.ipo_applications for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
