# Amir El Caftane

Production-minded storefront and admin dashboard for a Moroccan fashion shop built with React and Supabase.

## Project Structure

- `client/`: customer storefront
- `admin/`: shop administration dashboard
- `schema.sql`: Supabase database schema and policies

## Tech Stack

- React 18
- Create React App
- Supabase Auth
- Supabase Postgres
- Supabase Storage
- Recharts in the admin dashboard

## Local Setup

### 1. Install dependencies

Run these commands separately:

```powershell
cd client
npm install
```

```powershell
cd admin
npm install
```

### 2. Configure environment variables

Copy the example files and fill in your Supabase project values:

```powershell
Copy-Item client\.env.example client\.env
Copy-Item admin\.env.example admin\.env
```

Required variables:

- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`
- `PORT`

Default ports:

- client: `3000`
- admin: `3001`

### 3. Set up the database

Open Supabase SQL Editor and run the contents of `schema.sql`.

After creating your first account, promote it to admin with the SQL noted at the end of `schema.sql`.

### 4. Start the apps

Storefront:

```powershell
cd client
npm start
```

Admin dashboard:

```powershell
cd admin
npm start
```

## Current Status

This project already includes:

- storefront product browsing
- auth and profile management
- cart and wishlist
- checkout and order creation
- admin product management
- admin order management
- customer listing
- sales dashboard

## Production Readiness

This repo is currently closer to an MVP than a finished production deployment.

The next major work areas are tracked in [`PRODUCTION_ROADMAP.md`](./PRODUCTION_ROADMAP.md):

- routing and app structure
- encoding cleanup
- backend hardening
- payments and notifications
- testing and deployment
