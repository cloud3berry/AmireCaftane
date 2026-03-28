-- Run this entire file in Supabase SQL Editor

create extension if not exists "uuid-ossp";

-- PROFILES
create table if not exists public.profiles (
  id         uuid references auth.users(id) on delete cascade primary key,
  email      text,
  full_name  text,
  phone      text,
  city       text,
  address    text,
  avatar_url text,
  role       text default 'client' check (role in ('client','admin')),
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles(id, email, full_name)
  values(new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- PRODUCTS
create table if not exists public.products (
  id          uuid default uuid_generate_v4() primary key,
  title       text not null,
  description text,
  type        text check (type in ('caftan','takchita','jalaba')),
  category    text check (category in ('rent','buy')),
  price       numeric(10,2) not null,
  rent_price  numeric(10,2),
  colors      text[] default '{}',
  sizes       text[] default '{}',
  images      text[] default '{}',
  stock       integer default 1,
  available   boolean default true,
  featured    boolean default false,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- PRODUCTS ARCHIVE
create table if not exists public.products_archive (
  id          uuid default uuid_generate_v4() primary key,
  original_id uuid,
  title       text,
  description text,
  type        text,
  category    text,
  price       numeric(10,2),
  rent_price  numeric(10,2),
  colors      text[],
  sizes       text[],
  images      text[],
  stock       integer,
  reason      text,
  archived_at timestamptz default now(),
  archived_by uuid references auth.users(id)
);

-- ORDERS
create sequence if not exists order_seq start 1;

create table if not exists public.orders (
  id               uuid default uuid_generate_v4() primary key,
  order_number     text unique,
  user_id          uuid references auth.users(id),
  customer_name    text,
  customer_email   text,
  customer_phone   text,
  delivery_address text,
  delivery_city    text,
  event_date       date,
  subtotal         numeric(10,2),
  delivery_fee     numeric(10,2) default 0,
  total            numeric(10,2),
  payment_method   text check (payment_method in ('cash','stripe','paypal','cmi')),
  payment_status   text default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  status           text default 'pending' check (status in ('pending','confirmed','preparing','shipped','out_for_delivery','delivered','cancelled')),
  notes            text,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

create or replace function generate_order_number()
returns trigger as $$
begin
  new.order_number := 'CMD-' || to_char(now(),'YYYY') || '-' || lpad(nextval('order_seq')::text,4,'0');
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_order_number on public.orders;
create trigger set_order_number
  before insert on public.orders
  for each row execute procedure generate_order_number();

-- ORDER ITEMS
create table if not exists public.order_items (
  id         uuid default uuid_generate_v4() primary key,
  order_id   uuid references public.orders(id) on delete cascade,
  product_id uuid,
  title      text,
  image_url  text,
  category   text,
  size       text,
  color      text,
  unit_price numeric(10,2),
  quantity   integer default 1,
  subtotal   numeric(10,2)
);

-- ORDER TRACKING
create table if not exists public.order_tracking (
  id         uuid default uuid_generate_v4() primary key,
  order_id   uuid references public.orders(id) on delete cascade,
  status     text,
  message    text,
  latitude   double precision,
  longitude  double precision,
  created_at timestamptz default now(),
  created_by uuid references auth.users(id)
);

-- RLS
alter table public.profiles         enable row level security;
alter table public.products         enable row level security;
alter table public.products_archive enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.order_tracking   enable row level security;

drop policy if exists "profiles_select_own"  on public.profiles;
drop policy if exists "profiles_update_own"  on public.profiles;
drop policy if exists "products_public_read" on public.products;
drop policy if exists "products_admin_write" on public.products;
drop policy if exists "archive_admin"        on public.products_archive;
drop policy if exists "orders_own_read"      on public.orders;
drop policy if exists "orders_own_insert"    on public.orders;
drop policy if exists "orders_admin"         on public.orders;
drop policy if exists "items_insert"         on public.order_items;
drop policy if exists "items_own_read"       on public.order_items;
drop policy if exists "items_admin"          on public.order_items;
drop policy if exists "tracking_own_read"    on public.order_tracking;
drop policy if exists "tracking_admin"       on public.order_tracking;

create policy "profiles_select_own"  on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own"  on public.profiles for update using (auth.uid() = id);
create policy "products_public_read" on public.products for select using (true);
create policy "products_admin_write" on public.products for all
  using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));
create policy "archive_admin" on public.products_archive for all
  using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));
create policy "orders_own_read"   on public.orders for select using (auth.uid() = user_id);
create policy "orders_own_insert" on public.orders for insert with check (auth.uid() = user_id);
create policy "orders_admin"      on public.orders for all
  using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));
create policy "items_insert"    on public.order_items for insert with check (true);
create policy "items_own_read"  on public.order_items for select
  using (exists(select 1 from public.orders where id=order_id and user_id=auth.uid()));
create policy "items_admin"     on public.order_items for all
  using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));
create policy "tracking_own_read" on public.order_tracking for select
  using (exists(select 1 from public.orders where id=order_id and user_id=auth.uid()));
create policy "tracking_admin"    on public.order_tracking for all
  using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));

-- Storage bucket for product images
insert into storage.buckets(id,name,public) values('product-images','product-images',true) on conflict do nothing;

drop policy if exists "images_public_read"   on storage.objects;
drop policy if exists "images_admin_upload"  on storage.objects;
drop policy if exists "images_admin_delete"  on storage.objects;

create policy "images_public_read"  on storage.objects for select using (bucket_id='product-images');
create policy "images_admin_upload" on storage.objects for insert
  with check (bucket_id='product-images' and exists(select 1 from public.profiles where id=auth.uid() and role='admin'));
create policy "images_admin_delete" on storage.objects for delete
  using (bucket_id='product-images' and exists(select 1 from public.profiles where id=auth.uid() and role='admin'));

-- After signup, make yourself admin:
-- update public.profiles set role='admin' where email='your@email.com';
