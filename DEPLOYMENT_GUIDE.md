# Deployment Guide

This project is structured as two separate frontend apps:

- `client/` for the storefront
- `admin/` for the back office

They should be deployed as two separate sites that point to the same Supabase project.

## 1. Supabase Production Checklist

Before deploying either app:

- create a dedicated production Supabase project
- run `schema.sql` in the production SQL editor
- run `ADMIN_BOOTSTRAP.sql` after the first staff account signs up
- create the storage bucket expected by the app: `product-images`
- create the first admin user, then promote that profile to `admin`
- review RLS policies before launch and test both `client` and `admin` roles
- configure Auth URL settings

Recommended Auth settings:

- Site URL: your storefront domain
- Redirect URLs:
  - storefront production URL
  - admin production URL
  - local development URLs for both apps

## 2. Environment Variables

Both apps need:

- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`
- `PORT` for local development only

Files already included:

- `client/.env.example`
- `admin/.env.example`

## 3. Hosting Requirements

Because both apps use client-side routing, the host must rewrite unknown routes to `index.html`.

Examples:

- `client/public/_redirects`
- `admin/public/_redirects`

These help on Netlify-style hosting. If you deploy elsewhere, configure the equivalent SPA fallback rule manually.

## 4. Suggested Deployment Layout

Suggested domains:

- storefront: `shop.yourdomain.com`
- admin: `admin.yourdomain.com`

Avoid deploying the admin app under the exact same public path as the storefront unless you also add a clearer route boundary and hosting config.

## 5. Recommended Platforms

Good simple options:

- Netlify for `client/`
- Netlify for `admin/`
- Vercel for `client/`
- Vercel for `admin/`

Build settings for each app:

- Base directory: `client` or `admin`
- Build command: `npm run build`
- Publish directory: `build`

## 6. Pre-Launch Checks

Before launch, verify:

- storefront signup/login works on the production domain
- admin login works only for admin users
- image uploads succeed in storage
- checkout creates orders correctly
- admin order status changes appear in tracking
- hard refresh works on deep URLs like `/products/<id>` and `/orders`
- both apps have correct environment variables in hosting

## 7. After Launch

Set up:

- regular database backups
- uptime monitoring
- error tracking
- analytics
- a documented rollback plan

See also:

- `ADMIN_BOOTSTRAP.sql`
- `LAUNCH_CHECKLIST.md`
- `PAYMENTS_SETUP.md`
