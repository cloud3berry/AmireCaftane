-- Run these commands in the Supabase SQL Editor after the first admin account signs up.
-- Replace the email with the real shop owner or staff email.

update public.profiles
set role = 'admin'
where email = 'owner@example.com';

-- Verify the role was updated correctly.
select id, email, role, created_at
from public.profiles
where email = 'owner@example.com';

-- Optional: list all admins.
select id, email, full_name, role
from public.profiles
where role = 'admin'
order by created_at asc;
