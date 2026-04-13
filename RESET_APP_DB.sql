-- Run this first only if you want to reset the app tables cleanly.
-- This does NOT delete Auth users passwords.
-- If you want a full fresh start, also delete users manually from Supabase Authentication > Users.

drop trigger if exists on_auth_user_created on auth.users;

drop table if exists public.notifications cascade;
drop table if exists public.order_tracking cascade;
drop table if exists public.order_items cascade;
drop table if exists public.orders cascade;
drop table if exists public.products_archive cascade;
drop table if exists public.products cascade;
drop table if exists public.shop_settings cascade;
drop table if exists public.profiles cascade;

drop sequence if exists public.order_seq cascade;

drop function if exists public.generate_order_number() cascade;
drop function if exists public.set_updated_at() cascade;
drop function if exists public.is_admin(uuid) cascade;
drop function if exists public.handle_new_user() cascade;

-- Optional storage cleanup:
-- delete from storage.objects where bucket_id = 'product-images';
-- delete from storage.buckets where id = 'product-images';

-- Optional auth cleanup for the seeded test accounts in TEST_ACCOUNTS.sql:
-- delete from auth.identities
-- where user_id in (
--   select id
--   from auth.users
--   where email in ('admin.test@amirelcaftane.local', 'client.test@amirelcaftane.local')
-- );
-- delete from auth.users
-- where email in ('admin.test@amirelcaftane.local', 'client.test@amirelcaftane.local');
