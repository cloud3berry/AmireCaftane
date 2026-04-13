-- Run this after schema.sql in the Supabase SQL Editor.
-- This creates two confirmed email/password test users:
--   admin:  admin.test@amirelcaftane.local / AdminTest123!
--   client: client.test@amirelcaftane.local / ClientTest123!
--
-- Do not keep these accounts in production.

create extension if not exists pgcrypto;

do $$
declare
  v_now timestamptz := timezone('utc', now());
  v_admin_id uuid;
  v_client_id uuid;
begin
  select id into v_admin_id
  from auth.users
  where email = 'admin.test@amirelcaftane.local';

  if v_admin_id is null then
    v_admin_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      confirmation_sent_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    values (
      '00000000-0000-0000-0000-000000000000',
      v_admin_id,
      'authenticated',
      'authenticated',
      'admin.test@amirelcaftane.local',
      crypt('AdminTest123!', gen_salt('bf', 12)),
      v_now,
      v_now,
      v_now,
      v_now,
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Admin Test"}',
      v_now,
      v_now,
      '',
      '',
      '',
      ''
    );
  else
    update auth.users
    set
      encrypted_password = crypt('AdminTest123!', gen_salt('bf', 12)),
      email_confirmed_at = coalesce(email_confirmed_at, v_now),
      confirmation_sent_at = coalesce(confirmation_sent_at, v_now),
      recovery_sent_at = coalesce(recovery_sent_at, v_now),
      last_sign_in_at = coalesce(last_sign_in_at, v_now),
      raw_app_meta_data = '{"provider":"email","providers":["email"]}',
      raw_user_meta_data = '{"full_name":"Admin Test"}',
      updated_at = v_now,
      confirmation_token = '',
      email_change = '',
      email_change_token_new = '',
      recovery_token = ''
    where id = v_admin_id;
  end if;

  delete from auth.identities
  where user_id = v_admin_id
    and provider = 'email';

  insert into auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  values (
    gen_random_uuid(),
    v_admin_id,
    v_admin_id::text,
    jsonb_build_object(
      'sub', v_admin_id::text,
      'email', 'admin.test@amirelcaftane.local',
      'email_verified', true,
      'phone_verified', false
    ),
    'email',
    v_now,
    v_now,
    v_now
  );

  insert into public.profiles (id, email, full_name, role)
  values (
    v_admin_id,
    'admin.test@amirelcaftane.local',
    'Admin Test',
    'admin'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    role = excluded.role;

  update public.shop_settings
  set admin_email = 'admin.test@amirelcaftane.local'
  where id = 1;

  select id into v_client_id
  from auth.users
  where email = 'client.test@amirelcaftane.local';

  if v_client_id is null then
    v_client_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      confirmation_sent_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    values (
      '00000000-0000-0000-0000-000000000000',
      v_client_id,
      'authenticated',
      'authenticated',
      'client.test@amirelcaftane.local',
      crypt('ClientTest123!', gen_salt('bf', 12)),
      v_now,
      v_now,
      v_now,
      v_now,
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Client Test"}',
      v_now,
      v_now,
      '',
      '',
      '',
      ''
    );
  else
    update auth.users
    set
      encrypted_password = crypt('ClientTest123!', gen_salt('bf', 12)),
      email_confirmed_at = coalesce(email_confirmed_at, v_now),
      confirmation_sent_at = coalesce(confirmation_sent_at, v_now),
      recovery_sent_at = coalesce(recovery_sent_at, v_now),
      last_sign_in_at = coalesce(last_sign_in_at, v_now),
      raw_app_meta_data = '{"provider":"email","providers":["email"]}',
      raw_user_meta_data = '{"full_name":"Client Test"}',
      updated_at = v_now,
      confirmation_token = '',
      email_change = '',
      email_change_token_new = '',
      recovery_token = ''
    where id = v_client_id;
  end if;

  delete from auth.identities
  where user_id = v_client_id
    and provider = 'email';

  insert into auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  values (
    gen_random_uuid(),
    v_client_id,
    v_client_id::text,
    jsonb_build_object(
      'sub', v_client_id::text,
      'email', 'client.test@amirelcaftane.local',
      'email_verified', true,
      'phone_verified', false
    ),
    'email',
    v_now,
    v_now,
    v_now
  );

  insert into public.profiles (id, email, full_name, role)
  values (
    v_client_id,
    'client.test@amirelcaftane.local',
    'Client Test',
    'client'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    role = excluded.role;
end;
$$;

select id, email, role, full_name
from public.profiles
where email in (
  'admin.test@amirelcaftane.local',
  'client.test@amirelcaftane.local'
)
order by role desc, email asc;
