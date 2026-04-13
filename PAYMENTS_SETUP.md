# Payments Setup

The storefront now supports two launch states:

- `cash` for immediate launch
- `stripe` when the Stripe + Supabase Edge Function setup is completed

## 1. Frontend Environment Variables

In `client/.env`:

- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`
- `REACT_APP_STOREFRONT_URL`
- `REACT_APP_ADMIN_URL`
- `REACT_APP_ENABLE_STRIPE=true` when Stripe is ready

## 2. Required Supabase Function Secrets

Set these in the Supabase project for Edge Functions:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STOREFRONT_URL`

## 3. Edge Functions Included

- `supabase/functions/create-stripe-checkout`
- `supabase/functions/stripe-webhook`
- `supabase/config.toml` disables JWT verification for the Stripe webhook only

## 4. Stripe Flow

1. customer chooses card payment in checkout
2. storefront calls `create-stripe-checkout`
3. function validates products and creates the order in Supabase
4. function creates a Stripe Checkout Session
5. Stripe redirects the customer back to the storefront
6. `stripe-webhook` marks the order as paid when Stripe confirms payment

## 5. Important Notes

- the Stripe path needs Supabase Edge Functions deployed before it will work
- `cash` should remain available for launch even if Stripe is not ready
- keep Stripe disabled in the frontend until the webhook is tested in production
