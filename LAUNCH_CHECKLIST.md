# Launch Checklist

Use this checklist before handing the project to the shop.

## 1. Supabase Setup

- create the production Supabase project
- run `schema.sql`
- run `ADMIN_BOOTSTRAP.sql` after the first admin signs up
- confirm the `product-images` bucket exists
- confirm RLS is enabled on all tables
- add storefront and admin domains to Supabase Auth redirect settings

## 2. Environment Setup

- create `client/.env` from `client/.env.example`
- create `admin/.env` from `admin/.env.example`
- set the production `REACT_APP_SUPABASE_URL`
- set the production `REACT_APP_SUPABASE_ANON_KEY`
- confirm no secret service-role key is used in either frontend app

## 3. Storefront Checks

- sign up a new client account
- sign in and sign out successfully
- browse products
- open a product directly by URL
- add products to cart and wishlist
- complete a checkout with `cash`
- confirm the order appears in `orders` and `order_items`
- confirm the customer can see the order in the account area

## 4. Admin Checks

- sign in with an admin account
- confirm a non-admin account is rejected from the admin app
- create a product
- update a product
- archive and restore a product
- update an order status and confirm tracking is created
- review customers and sales dashboard pages

## 5. Hosting Checks

- deploy `client/` and `admin/` as separate apps
- confirm SPA rewrites are active
- hard refresh deep routes like `/products/<id>` and `/orders`
- confirm image URLs load correctly from Supabase Storage
- confirm both apps use HTTPS

## 6. Operational Readiness

- decide who manages product uploads
- decide who confirms orders each day
- define a cancellation and refund process
- set a backup/export routine for orders and customers
- add monitoring and error logging

## 7. Day-One Recommendation

For the first public launch, keep payments simple:

- enable `cash` only
- hide or leave disabled Stripe, PayPal, and CMI until they are fully integrated and tested

If Stripe is part of launch:

- complete `PAYMENTS_SETUP.md`
- deploy both Supabase Edge Functions
- test a real Stripe payment in production mode
- confirm the webhook changes the order to `paid`
