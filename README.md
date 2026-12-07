# Forma

> **Design yours. We build it.**

Bangla-first web app where Bangladeshi small online sellers choose a website template, customize it with a live preview, pick features, and place an order — while the Forma team manages orders, payment proofs, pricing, and auto-generated AI build prompts from a private Admin panel.

## Tech Stack

- **Framework**: Next.js (App Router) + TypeScript, deployed to Cloudflare Workers via `@opennextjs/cloudflare`
- **Styling**: Tailwind CSS (`Plus Jakarta Sans` + `Hind Siliguri`)
- **Database, Auth, Storage**: Supabase (Postgres with Row-Level Security, Auth, Storage buckets)
- **Validation**: Zod (shared client & server schemas)
- **Email**: Resend (server-only order alerts)
- **Analytics**: Meta Pixel + Conversions API, Google Analytics 4

## Project Structure

- `src/app/` — App Router routes (`/`, `/admin/login`, etc.)
- `src/components/ui/` — Shared UI component library (`Button`, `Card`, `Badge`, `Input`, `Select`, `Toggle`, `Stepper`, `Modal`, `Toast`, `PriceTag`, `EmptyState`)
- `src/components/layout/` — Bilingual header, footer, floating WhatsApp/Messenger, and language context
- `src/i18n/` — Bangla (`bn`, default) & English (`en`) translation dictionaries + Bangla digit/currency formatters
- `src/lib/` — Environment config, Supabase browser/server/admin clients, and public settings loader
- `supabase/migrations/` — SQL schema, RLS policies, views, functions, triggers, and Storage buckets
- `supabase/seed.sql` — Sample templates, features, packages, payment methods, default settings, FAQs, and info pages
- `scripts/seed.ts` — Creates the initial Owner admin user from environment variables
- `public/brand/` & `public/favicon/` — Official Forma SVG/PNG logo kit and favicons

## Local Development

1. Copy `.env.example` to `.env.local` and fill in your Supabase keys, admin seed credentials, and optional Resend/Turnstile keys.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the SQL migrations (`supabase/migrations/*.sql`) and `supabase/seed.sql` in your Supabase project (via Supabase SQL Editor or `supabase db push`).
4. Seed the initial Owner admin account:
   ```bash
   npm run seed
   ```
5. Start the local dev server:
   ```bash
   npm run dev
   ```

## Cloudflare & Supabase Deployment

- **Cloudflare build command**: `npm run cf:build` (or `npx @opennextjs/cloudflare build`)
- **Cloudflare deploy command**: `npx wrangler deploy` (configured via `wrangler.jsonc` and `open-next.config.ts`)
- **Required Cloudflare environment variables / secrets**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `SUPABASE_SECRET_KEY` (secret)
  - `NEXT_PUBLIC_SITE_URL`
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
  - `TURNSTILE_SECRET_KEY` (secret)
  - `RESEND_API_KEY` (secret)
  - `RESEND_FROM_EMAIL`
  - `ORDER_ALERT_EMAIL`
  - `META_CAPI_ACCESS_TOKEN` (secret, optional)
