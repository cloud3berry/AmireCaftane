# Email Setup

This repo now includes an email notification scaffold for:

- new order confirmation
- admin new-order alert
- customer status update email

## Current State

The project is prepared for email sending through a Supabase Edge Function:

- `supabase/functions/send-order-email`

It is safe to keep the repo as-is until real provider keys are added.

## Required Secrets

Set these later in Supabase Edge Function secrets:

- `EMAIL_PROVIDER_API_KEY`
- `EMAIL_FROM`
- `SHOP_CONTACT_EMAIL`
- `SHOP_ADMIN_EMAIL`

## When Emails Are Triggered

- after a new order is created
- after an order status changes in admin

## Important

The fake contact emails in the storefront are placeholders. Replace them before delivery or launch.
