# Production Roadmap

## Goal

Turn the current MVP into a shop-ready system that a real business can run daily with confidence.

## Phase 1: Foundation

- Add repo hygiene and setup docs
- Remove committed dependencies from version control
- Fix broken text encoding across client and admin UI
- Replace app-state page switching with real routing
- Standardize environment setup and local development flow
- Add linting and formatting

## Phase 2: Core Commerce Hardening

- Validate checkout input more strictly
- Move sensitive order logic away from the client where appropriate
- Ensure prices and totals are validated server-side
- Prevent invalid orders for unavailable or out-of-stock products
- Tighten Supabase RLS and business rules

## Phase 3: Admin Reliability

- Improve product form validation
- Improve image upload behavior and media cleanup
- Add order workflow safeguards and clearer status updates
- Add search, filters, and operational quality-of-life improvements

## Phase 4: Real Payments And Messaging

- Launch with one real payment path first
- Hide unfinished payment methods until they are integrated
- Add customer notifications for order confirmation and status changes

## Phase 5: Launch Readiness

- Add automated tests for auth, checkout, and order workflows
- Add deployment process and environment documentation
- Add monitoring and error reporting
- Add backup/export procedures
- Perform mobile and browser QA

## Recommended Immediate Next Steps

1. Fix text encoding issues across the UI
2. Introduce real routing for storefront and admin
3. Audit and harden database policies and order creation flow
4. Simplify launch payment options to only what is actually supported
