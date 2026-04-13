# Testing Guide

Use this guide before hosting so you can validate the project locally.

## 1. Storefront

- open the client app
- browse the home page, products, about, services, FAQ
- sign up a new client account
- sign in and update the profile
- add items to wishlist and cart
- place a `cash` checkout
- open `Mes Commandes`
- open `Notifications`
- print the customer order recap

## 2. Admin

- open the admin app
- sign in with an admin account
- create or update a product
- archive and restore a product
- open an order
- change the order status
- confirm the customer gets:
  - order tracking update
  - internal notification
- print the admin order sheet
- export the order CSV

## 3. Fake Contact Info

The current shop contact values are fake placeholders and live in:

- `client/src/config/shop.js`

Replace them before delivery.

## 4. Stripe

For local testing, keep:

- `REACT_APP_ENABLE_STRIPE=false`

Test the `cash` flow first.

## 5. Email

The email function is scaffolded but not live until you add a real provider.

See:

- `EMAIL_SETUP.md`
