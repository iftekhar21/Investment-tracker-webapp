-- Run once in Supabase SQL Editor (from your local diff)
alter table public.investments add column if not exists exchange text;
alter table public.stock_watchlist add column if not exists exchange text;
alter table public.investor_positions add column if not exists capital_returned numeric default 0;
alter table public.investor_positions add column if not exists exit_date date;
