-- Run once in Supabase SQL Editor
alter table public.investments add column if not exists symbol text;
alter table public.investments add column if not exists scheme_code text;
alter table public.investments add column if not exists last_price numeric;
alter table public.investments add column if not exists last_updated_at timestamptz;
alter table public.investments add column if not exists exchange text;
