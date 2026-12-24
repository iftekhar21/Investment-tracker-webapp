-- Run once in Supabase SQL Editor
alter table public.investments add column if not exists exchange text;
alter table public.stock_watchlist add column if not exists exchange text default 'NSE';
alter table public.investor_positions add column if not exists capital_returned numeric not null default 0;
