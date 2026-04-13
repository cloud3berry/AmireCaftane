# Hosting Checklist

Use this when you are ready to deploy the two apps.

## Recommended Layout

- storefront app: `shop.yourdomain.com`
- admin app: `admin.yourdomain.com`
- both apps use the same production Supabase project

## Option A: Netlify

### Storefront

- site root: `client`
- build command: `npm run build`
- publish directory: `build`
- environment variables:
  - `REACT_APP_SUPABASE_URL`
  - `REACT_APP_SUPABASE_ANON_KEY`
  - `REACT_APP_STOREFRONT_URL`
  - `REACT_APP_ADMIN_URL`
  - `REACT_APP_ENABLE_STRIPE`

### Admin

- site root: `admin`
- build command: `npm run build`
- publish directory: `build`
- environment variables:
  - `REACT_APP_SUPABASE_URL`
  - `REACT_APP_SUPABASE_ANON_KEY`
  - `REACT_APP_STOREFRONT_URL`
  - `REACT_APP_ADMIN_URL`

### Notes

- `_redirects` files are already included for SPA routing
- set custom domains after the first successful deploy

## Option B: Vercel

### Storefront

- root directory: `client`
- framework preset: `Create React App`
- build command: `npm run build`
- output directory: `build`

### Admin

- root directory: `admin`
- framework preset: `Create React App`
- build command: `npm run build`
- output directory: `build`

### Notes

- add a rewrite rule to send all routes to `/index.html`
- `client/vercel.json` and `admin/vercel.json` are already included
- set the same environment variables as above

## Supabase Auth Settings

Set these in the production Supabase dashboard:

- Site URL: `https://shop.yourdomain.com`
- Redirect URLs:
  - `https://shop.yourdomain.com`
  - `https://admin.yourdomain.com`
  - `http://localhost:3000`
  - `http://localhost:3001`

## Stripe Production Settings

Only if you are enabling Stripe:

- deploy `create-stripe-checkout`
- deploy `stripe-webhook`
- set:
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `STRIPE_SECRET_KEY`
  - `STRIPE_WEBHOOK_SECRET`
  - `STOREFRONT_URL`
- set `REACT_APP_ENABLE_STRIPE=true` in the storefront host

## Final Go-Live Check

- storefront loads on the real domain
- admin loads on the real domain
- login works in both apps
- checkout works with `cash`
- Stripe works only if fully configured
- deep links refresh correctly
- uploaded images display correctly
