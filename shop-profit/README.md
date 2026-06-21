# ShopProfit — Inventory & Profit MVP

A dead-simple, mobile-first inventory + profit tracking SaaS for small shops.
No product catalogs, no SKUs — just numbers: sell, restock, and check stock.

## Tech stack
- Next.js 14 (App Router) + TypeScript
- Supabase (Postgres + Auth) with Row Level Security for multi-tenancy
- TailwindCSS
- Next.js API routes for business logic (sell / restock / calculate)

## 1. Local setup

```bash
npm install
cp .env.local.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

App runs at http://localhost:3000

## 2. Supabase setup

1. Create a project at https://supabase.com
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`.
   This creates the `shops`, `profiles`, `inventory`, and `transactions`
   tables, plus Row Level Security policies that strictly scope every
   query to the logged-in user's `shop_id` — no shop can ever see another
   shop's data.
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. (Recommended for fast local testing) In **Authentication → Providers →
   Email**, turn OFF "Confirm email" so signups log straight in without
   needing to click an email link.

## 3. How the data model works

- Each user has a `profiles` row linking them to exactly one `shops` row.
- Each shop has exactly one `inventory` row — a single running stock
  number, plus the current `buy_price` and `sell_price`.
- Every sale, restock, or stock check writes a row to `transactions`,
  giving you a full audit trail.

### Formulas (see `lib/formulas.ts`)
```
expected_stock = stock + restock - sales   (maintained live as inventory.stock_quantity)
accuracy       = (physical / expected) * 100
loss           = max(0, expected - physical) * buy_price
profit         = (sell_price - buy_price) * quantity_sold
```

## 4. Pages

| Route          | Purpose                                   |
|----------------|--------------------------------------------|
| `/`            | Landing page                               |
| `/signup`      | Create account (creates shop + inventory)  |
| `/login`       | Log in                                     |
| `/dashboard`   | KPIs, mismatch alerts, recent activity     |
| `/sell`        | Log a sale (auto profit calc)              |
| `/restock`     | Add stock, optionally update prices        |
| `/calculate`   | Physical stock count vs expected stock     |
| `/reports`     | Full transaction history & totals          |
| `/pricing`     | Pricing page (UI only, no payments yet)    |

## 5. Seed / demo data

After signing up once through `/signup`, you'll already have a shop and
inventory row. To add demo transactions, run in the Supabase SQL editor
(replace `YOUR_SHOP_ID` with your shop's UUID from the `shops` table):

```sql
insert into transactions (shop_id, type, quantity, buy_price, sell_price, profit)
values
  ('YOUR_SHOP_ID', 'RESTOCK', 100, 50, 80, null),
  ('YOUR_SHOP_ID', 'SALE', 10, 50, 80, 300),
  ('YOUR_SHOP_ID', 'SALE', 5, 50, 80, 150);

update inventory set stock_quantity = 85, buy_price = 50, sell_price = 80
  where shop_id = 'YOUR_SHOP_ID';
```

## 6. Deployment (Vercel + Supabase)

1. Push this project to a GitHub repo.
2. Go to https://vercel.com → New Project → import the repo.
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. Vercel auto-detects Next.js — no build config needed.
5. In Supabase → **Authentication → URL Configuration**, add your Vercel
   deployment URL to "Site URL" and "Redirect URLs" so auth works in prod.

## 7. MVP scope (intentionally excluded)

No barcode scanning, no product categories, no warehouses, no AI features,
no complex analytics, no ERP features. This is intentionally a single
running stock number per shop — simplicity is the product.
