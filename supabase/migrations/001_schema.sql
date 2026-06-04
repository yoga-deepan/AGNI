-- =====================================================
-- SivaCrackers Ecommerce — Supabase SQL Schema
-- Run this in Supabase SQL Editor
-- =====================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ─────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text,
  email       text,
  phone       text,
  role        text not null default 'user' check (role in ('user','admin')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);
alter table profiles enable row level security;
create policy "Users can read/update own profile"
  on profiles for all using (auth.uid() = id);
create policy "Admins can read all profiles"
  on profiles for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, phone, name)
  values (new.id, new.phone, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ─── CATEGORIES ───────────────────────────────────
create table if not exists categories (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  image_url   text,
  banner_url  text,
  description text,
  sort_order  int default 0,
  created_at  timestamptz default now()
);
alter table categories enable row level security;
create policy "Anyone can read categories" on categories for select using (true);
create policy "Admins can manage categories" on categories for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Seed categories
insert into categories (name, slug, sort_order) values
  ('Sparklers',       'sparklers',       1),
  ('Flower Pots',     'flower-pots',     2),
  ('Ground Chakkars', 'ground-chakkars', 3),
  ('Rockets',         'rockets',         4),
  ('Bombs',           'bombs',           5),
  ('Kids Crackers',   'kids-crackers',   6),
  ('Twinkling Stars', 'twinkling-stars', 7),
  ('Fancy Crackers',  'fancy-crackers',  8),
  ('Gift Boxes',      'gift-boxes',      9),
  ('Combo Offers',    'combo-offers',    10)
on conflict (slug) do nothing;

-- ─── PRODUCTS ─────────────────────────────────────
create table if not exists products (
  id               uuid primary key default uuid_generate_v4(),
  category_id      uuid references categories(id) on delete set null,
  name             text not null,
  slug             text not null unique,
  description      text,
  safety_info      text,
  sku              text,
  mrp              numeric(10,2),
  offer_price      numeric(10,2) not null,
  sound_level      text default 'Medium' check (sound_level in ('Low','Medium','High')),
  is_kids_safe     boolean default false,
  is_green_cracker boolean default false,
  is_bestseller    boolean default false,
  is_active        boolean default true,
  in_stock         boolean default true,
  stock_qty        int default 100,
  rating           numeric(3,2) default 0,
  review_count     int default 0,
  image_url        text,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);
alter table products enable row level security;
create policy "Anyone can read active products" on products for select using (is_active = true);
create policy "Admins can manage products" on products for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create index if not exists idx_products_category on products(category_id);
create index if not exists idx_products_slug on products(slug);
create index if not exists idx_products_active on products(is_active);

-- ─── PRODUCT IMAGES ───────────────────────────────
create table if not exists product_images (
  id          uuid primary key default uuid_generate_v4(),
  product_id  uuid references products(id) on delete cascade not null,
  url         text not null,
  is_primary  boolean default false,
  sort_order  int default 0,
  created_at  timestamptz default now()
);
alter table product_images enable row level security;
create policy "Anyone can read product images" on product_images for select using (true);
create policy "Admins can manage product images" on product_images for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ─── ADDRESSES ────────────────────────────────────
create table if not exists addresses (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid references profiles(id) on delete cascade not null,
  name           text not null,
  phone          text not null,
  address_line1  text not null,
  address_line2  text,
  city           text not null,
  state          text not null,
  pincode        text not null,
  is_default     boolean default false,
  created_at     timestamptz default now()
);
alter table addresses enable row level security;
create policy "Users can manage own addresses"
  on addresses for all using (auth.uid() = user_id);

-- ─── COUPONS ──────────────────────────────────────
create table if not exists coupons (
  id               uuid primary key default uuid_generate_v4(),
  code             text not null unique,
  discount_type    text not null check (discount_type in ('percentage','flat')),
  discount_value   numeric(10,2) not null,
  min_order_value  numeric(10,2),
  max_discount     numeric(10,2),
  expires_at       timestamptz,
  is_active        boolean default true,
  created_at       timestamptz default now()
);
alter table coupons enable row level security;
create policy "Anyone can read active coupons" on coupons for select using (is_active = true);
create policy "Admins can manage coupons" on coupons for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ─── ORDERS ───────────────────────────────────────
create table if not exists orders (
  id                   uuid primary key default uuid_generate_v4(),
  user_id              uuid references profiles(id) on delete set null,
  address_id           uuid references addresses(id) on delete set null,
  coupon_id            uuid references coupons(id) on delete set null,
  subtotal             numeric(10,2) not null default 0,
  discount             numeric(10,2) default 0,
  delivery_charge      numeric(10,2) default 0,
  grand_total          numeric(10,2) not null,
  status               text not null default 'pending'
                         check (status in ('pending','packed','shipped','delivered','cancelled','payment_failed')),
  payment_status       text default 'pending'
                         check (payment_status in ('pending','paid','failed','refunded')),
  razorpay_order_id    text,
  razorpay_payment_id  text,
  delivery_date        date,
  notes                text,
  created_at           timestamptz default now(),
  updated_at           timestamptz default now()
);
alter table orders enable row level security;
create policy "Users can read own orders"
  on orders for select using (auth.uid() = user_id);
create policy "Users can create orders"
  on orders for insert with check (auth.uid() = user_id);
create policy "Admins can manage all orders" on orders for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create index if not exists idx_orders_user on orders(user_id);

-- ─── ORDER ITEMS ──────────────────────────────────
create table if not exists order_items (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid references orders(id) on delete cascade not null,
  product_id  uuid references products(id) on delete set null,
  quantity    int not null check (quantity > 0),
  unit_price  numeric(10,2) not null,
  total_price numeric(10,2) not null,
  created_at  timestamptz default now()
);
alter table order_items enable row level security;
create policy "Users can read own order items"
  on order_items for select using (
    exists (select 1 from orders where id = order_id and user_id = auth.uid())
  );
create policy "Users can create order items"
  on order_items for insert with check (
    exists (select 1 from orders where id = order_id and user_id = auth.uid())
  );
create policy "Admins can manage order items" on order_items for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ─── WISHLIST ─────────────────────────────────────
create table if not exists wishlist (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references profiles(id) on delete cascade not null,
  product_id  uuid references products(id) on delete cascade not null,
  created_at  timestamptz default now(),
  unique(user_id, product_id)
);
alter table wishlist enable row level security;
create policy "Users can manage own wishlist"
  on wishlist for all using (auth.uid() = user_id);

-- ─── BULK ENQUIRIES ───────────────────────────────
create table if not exists bulk_enquiries (
  id               uuid primary key default uuid_generate_v4(),
  name             text not null,
  phone            text not null,
  email            text,
  city             text,
  qty              text,
  product_interest text,
  notes            text,
  created_at       timestamptz default now()
);
alter table bulk_enquiries enable row level security;
create policy "Anyone can create bulk enquiries"
  on bulk_enquiries for insert with check (true);
create policy "Admins can read bulk enquiries" on bulk_enquiries for select
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ─── STORAGE BUCKETS ──────────────────────────────
-- Run separately in Supabase Storage UI or via API:
-- Create bucket: "product-images" (public)
-- Create bucket: "category-images" (public)

-- ─── SAMPLE PRODUCTS (optional seed) ──────────────
-- Uncomment and modify to seed test products after categories are created
/*
insert into products (name, slug, offer_price, mrp, sound_level, is_bestseller, in_stock, stock_qty, category_id, rating, review_count)
select
  'Golden Sparklers 25cm (Box of 10)', 'golden-sparklers-25cm', 149, 199, 'Low', true, true, 500, id, 4.8, 234
from categories where slug = 'sparklers'
on conflict (slug) do nothing;
*/
