-- ============================================================
-- SHOP PROFIT MVP — Supabase schema
-- Run this in the Supabase SQL editor.
-- ============================================================

-- 1. SHOPS -----------------------------------------------------
create table if not exists shops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- 2. PROFILES (extends auth.users, links a user -> a shop) -----
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  shop_id uuid not null references shops(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3. INVENTORY (one row per shop — single running number) ------
create table if not exists inventory (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null unique references shops(id) on delete cascade,
  stock_quantity numeric not null default 0,
  buy_price numeric not null default 0,
  sell_price numeric not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. TRANSACTIONS (log of every sale / restock / stock count) --
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  type text not null check (type in ('SALE', 'RESTOCK', 'CALC')),
  quantity numeric not null default 0,
  buy_price numeric,
  sell_price numeric,
  profit numeric,
  physical_count numeric,
  expected_stock numeric,
  difference numeric,
  accuracy numeric,
  loss numeric,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_shop_id on transactions(shop_id);
create index if not exists idx_transactions_created_at on transactions(created_at);

-- ============================================================
-- ROW LEVEL SECURITY — strict multi-tenant isolation by shop_id
-- ============================================================
alter table shops enable row level security;
alter table profiles enable row level security;
alter table inventory enable row level security;
alter table transactions enable row level security;

-- Helper: get the shop_id of the logged-in user
create or replace function auth_shop_id()
returns uuid
language sql
security definer
stable
as $$
  select shop_id from profiles where id = auth.uid()
$$;

-- PROFILES: a user can only see/update their own profile row
create policy "profiles_select_own" on profiles
  for select using (id = auth.uid());
create policy "profiles_insert_own" on profiles
  for insert with check (id = auth.uid());
create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

-- SHOPS: user can only see their own shop
create policy "shops_select_own" on shops
  for select using (id = auth_shop_id());
create policy "shops_insert_any" on shops
  for insert with check (true); -- created during signup before profile exists
create policy "shops_update_own" on shops
  for update using (id = auth_shop_id());

-- INVENTORY: scoped strictly to the user's shop
create policy "inventory_select_own_shop" on inventory
  for select using (shop_id = auth_shop_id());
create policy "inventory_insert_own_shop" on inventory
  for insert with check (shop_id = auth_shop_id());
create policy "inventory_update_own_shop" on inventory
  for update using (shop_id = auth_shop_id());

-- TRANSACTIONS: scoped strictly to the user's shop
create policy "transactions_select_own_shop" on transactions
  for select using (shop_id = auth_shop_id());
create policy "transactions_insert_own_shop" on transactions
  for insert with check (shop_id = auth_shop_id());

-- ============================================================
-- SEED / DEMO DATA (optional — run manually after creating a
-- demo user through the signup page, then replace the UUIDs)
-- ============================================================
-- insert into shops (id, name) values ('00000000-0000-0000-0000-000000000001', 'Demo Shop');
-- insert into inventory (shop_id, stock_quantity, buy_price, sell_price)
--   values ('00000000-0000-0000-0000-000000000001', 100, 50, 80);
