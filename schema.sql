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
  values(new.id, new.email, new.raw_user_meta_data->>'full_name')
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name);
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
  updated_at  timestamptz default now(),
  constraint products_title_not_blank check (length(trim(title)) >= 3),
  constraint products_price_positive check (price > 0),
  constraint products_stock_non_negative check (stock >= 0),
  constraint products_rent_price_valid check (
    (category = 'rent' and rent_price is not null and rent_price > 0)
    or
    (category = 'buy')
  )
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
  payment_reference text,
  payment_status   text default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  paid_at          timestamptz,
  status           text default 'pending' check (status in ('pending','confirmed','preparing','shipped','out_for_delivery','delivered','cancelled')),
  notes            text,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now(),
  constraint orders_customer_name_not_blank check (length(trim(coalesce(customer_name, ''))) >= 3),
  constraint orders_customer_email_not_blank check (length(trim(coalesce(customer_email, ''))) >= 5),
  constraint orders_customer_phone_not_blank check (length(trim(coalesce(customer_phone, ''))) >= 8),
  constraint orders_delivery_address_not_blank check (length(trim(coalesce(delivery_address, ''))) >= 5),
  constraint orders_delivery_city_not_blank check (length(trim(coalesce(delivery_city, ''))) >= 2),
  constraint orders_amounts_non_negative check (subtotal >= 0 and delivery_fee >= 0 and total >= 0)
);

alter table if exists public.orders add column if not exists payment_reference text;
alter table if exists public.orders add column if not exists paid_at timestamptz;
create index if not exists orders_payment_reference_idx on public.orders(payment_reference);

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
  subtotal   numeric(10,2),
  constraint order_items_quantity_positive check (quantity > 0),
  constraint order_items_unit_price_non_negative check (unit_price >= 0),
  constraint order_items_subtotal_non_negative check (subtotal >= 0)
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = check_user_id
      and role = 'admin'
  );
$$;

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
  before update on public.products
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
  before update on public.orders
  for each row execute procedure public.set_updated_at();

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

-- NOTIFICATIONS
create table if not exists public.notifications (
  id         uuid default uuid_generate_v4() primary key,
  user_id    uuid references auth.users(id) on delete cascade not null,
  order_id   uuid references public.orders(id) on delete cascade,
  title      text not null,
  message    text not null,
  type       text default 'info' check (type in ('info','success','warning','error')),
  read_at    timestamptz,
  created_at timestamptz default now()
);

-- SHOP SETTINGS
create table if not exists public.shop_settings (
  id            integer primary key default 1 check (id = 1),
  brand_name    text not null default 'Amir El Caftane',
  contact_email text not null default 'contact@amirelcaftane-demo.com',
  admin_email   text not null default 'admin@amirelcaftane-demo.com',
  phone         text not null default '+212 600 11 22 33',
  whatsapp      text not null default '+212 600 11 22 33',
  city          text not null default 'Casablanca',
  address       text not null default '12 Rue des Artisans, Casablanca',
  hours         text not null default 'Lundi au Samedi, 10:00 - 19:00',
  instagram     text not null default '@amir.el.caftane.demo',
  updated_at    timestamptz default now()
);

insert into public.shop_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists set_shop_settings_updated_at on public.shop_settings;
create trigger set_shop_settings_updated_at
  before update on public.shop_settings
  for each row execute procedure public.set_updated_at();

-- RLS
alter table public.profiles         enable row level security;
alter table public.products         enable row level security;
alter table public.products_archive enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.order_tracking   enable row level security;
alter table public.notifications    enable row level security;
alter table public.shop_settings    enable row level security;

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
drop policy if exists "notifications_own_read" on public.notifications;
drop policy if exists "notifications_own_insert" on public.notifications;
drop policy if exists "notifications_own_update" on public.notifications;
drop policy if exists "notifications_admin" on public.notifications;
drop policy if exists "profiles_admin_select" on public.profiles;
drop policy if exists "profiles_admin_update" on public.profiles;
drop policy if exists "shop_settings_public_read" on public.shop_settings;
drop policy if exists "shop_settings_admin" on public.shop_settings;

create policy "profiles_select_own"  on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own"  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
create policy "profiles_admin_select" on public.profiles for select
  using (public.is_admin());
create policy "profiles_admin_update" on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());
create policy "products_public_read" on public.products for select using (true);
create policy "products_admin_write" on public.products for all
  using (public.is_admin())
  with check (public.is_admin());
create policy "archive_admin" on public.products_archive for all
  using (public.is_admin())
  with check (public.is_admin());
create policy "orders_own_read"   on public.orders for select using (auth.uid() = user_id);
create policy "orders_own_insert" on public.orders for insert with check (auth.uid() = user_id);
create policy "orders_admin"      on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());
create policy "items_insert"    on public.order_items for insert
  with check (
    exists(select 1 from public.orders where id=order_id and user_id=auth.uid())
    or
    public.is_admin()
  );
create policy "items_own_read"  on public.order_items for select
  using (exists(select 1 from public.orders where id=order_id and user_id=auth.uid()));
create policy "items_admin"     on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());
create policy "tracking_own_read" on public.order_tracking for select
  using (exists(select 1 from public.orders where id=order_id and user_id=auth.uid()));
create policy "tracking_admin"    on public.order_tracking for all
  using (public.is_admin())
  with check (public.is_admin());
create policy "notifications_own_read" on public.notifications for select
  using (auth.uid() = user_id);
create policy "notifications_own_insert" on public.notifications for insert
  with check (auth.uid() = user_id);
create policy "notifications_own_update" on public.notifications for update
  using (auth.uid() = user_id);
create policy "notifications_admin" on public.notifications for all
  using (public.is_admin())
  with check (public.is_admin());
create policy "shop_settings_public_read" on public.shop_settings for select using (true);
create policy "shop_settings_admin" on public.shop_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- Storage bucket for product images
insert into storage.buckets(id,name,public) values('product-images','product-images',true) on conflict do nothing;

drop policy if exists "images_public_read"   on storage.objects;
drop policy if exists "images_admin_upload"  on storage.objects;
drop policy if exists "images_admin_delete"  on storage.objects;

create policy "images_public_read"  on storage.objects for select using (bucket_id='product-images');
create policy "images_admin_upload" on storage.objects for insert
  with check (bucket_id='product-images' and public.is_admin());
create policy "images_admin_delete" on storage.objects for delete
  using (bucket_id='product-images' and public.is_admin());

-- After signup, make yourself admin:
-- update public.profiles set role='admin' where email='your@email.com';
-- For repeatable demo accounts, run TEST_ACCOUNTS.sql after schema.sql.
