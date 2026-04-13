-- Run this in Supabase SQL Editor if admin/client login fails with:
-- infinite recursion detected in policy for relation "profiles"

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

drop policy if exists "profiles_admin_select" on public.profiles;
drop policy if exists "profiles_admin_update" on public.profiles;
drop policy if exists "products_admin_write" on public.products;
drop policy if exists "archive_admin" on public.products_archive;
drop policy if exists "orders_admin" on public.orders;
drop policy if exists "items_insert" on public.order_items;
drop policy if exists "items_admin" on public.order_items;
drop policy if exists "tracking_admin" on public.order_tracking;
drop policy if exists "notifications_admin" on public.notifications;
drop policy if exists "shop_settings_admin" on public.shop_settings;
drop policy if exists "images_admin_upload" on storage.objects;
drop policy if exists "images_admin_delete" on storage.objects;

create policy "profiles_admin_select" on public.profiles for select
  using (public.is_admin());

create policy "profiles_admin_update" on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "products_admin_write" on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "archive_admin" on public.products_archive for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "orders_admin" on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "items_insert" on public.order_items for insert
  with check (
    exists(select 1 from public.orders where id = order_id and user_id = auth.uid())
    or public.is_admin()
  );

create policy "items_admin" on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "tracking_admin" on public.order_tracking for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "notifications_admin" on public.notifications for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "shop_settings_admin" on public.shop_settings for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "images_admin_upload" on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "images_admin_delete" on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());
