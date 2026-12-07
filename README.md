# Forma

> **Design yours. We build it.**

Bangla-first web application where Bangladeshi small online sellers choose a website template, customize it with a live preview, pick add-on features, and place an order — while the Forma team manages orders, payment proofs, catalog/pricing, and auto-generated AI build prompts from a protected Admin panel.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript, deployed to Cloudflare Workers via `@opennextjs/cloudflare`
- **Styling**: Tailwind CSS (`Plus Jakarta Sans` + `Hind Siliguri`)
- **Database, Auth, Storage**: Supabase (Postgres with Row-Level Security, Auth + optional TOTP 2FA, private & public Storage buckets)
- **Validation**: Zod (shared client & server schemas)
- **Email**: Resend REST API (`src/lib/email.ts`, server-only)
- **Analytics & Security**: Meta Pixel + deduplicated Conversions API, Google Analytics 4, Cloudflare Turnstile, security headers, and rate limiting

## Project Structure

- `src/app/` — Public routes (`/`, `/templates`, `/templates/[slug]`, `/customize/[slug]`, `/customize/[slug]/features`, `/order`, `/order/[orderCode]`, `/pricing`, `/track`, `/about`, `/contact`, `/terms`, `/privacy`, `/refund`), Admin routes (`/admin`, `/admin/login`, `/admin/orders`, `/admin/templates`, `/admin/features`, `/admin/packages`, `/admin/payments`, `/admin/settings`, `/admin/reviews`, `/admin/users`, `/admin/activity`), and API handlers (`/api/*`)
- `src/templates/` — Shared live mini e-commerce renderer (`TemplatePreview.tsx`), SVG product illustrations, and category demo catalogs
- `src/customizer/` — 5-step mobile-first customizer workspace (`CustomizerWorkspace.tsx`) and features checklist (`FeaturesSelectionView.tsx`)
- `src/admin/` — Admin views, layout shell, order detail with prompt version manager, and CRUD screens
- `src/components/ui/` — Shared component library (`Button`, `Card`, `Badge`, `Input`, `Select`, `Toggle`, `Stepper`, `Modal`, `Toast`, `PriceTag`, `EmptyState`)
- `src/i18n/` — Bangla (`bn`, default) & English (`en`) translation dictionaries + Bangla digit/currency formatters
- `src/lib/` — Supabase clients, pricing calculator, server-only prompt generator (`promptGenerator.ts`), ZIP builder, Meta CAPI, Turnstile, and rate limiting
- `supabase/migrations/` & `supabase/seed.sql` — SQL schema, RLS policies, safe public views, Storage buckets, and default seed data
- `scripts/seed.ts` — Creates/ensures the initial Owner admin user from environment variables
- `ADMIN_GUIDE.md` — Simple Bangla guide for operating the Admin panel

## Local Development

1. Copy `.env.example` to `.env.local` and fill in your Supabase keys, admin seed credentials, and optional Resend / Turnstile / Meta CAPI keys.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run `supabase/migrations/*.sql` and `supabase/seed.sql` in your Supabase SQL Editor (or via `supabase db push`).
4. Seed the initial Owner admin account:
   ```bash
   npm run seed
   ```
5. Start the local dev server:
   ```bash
   npm run dev
   ```

## How to Add a Template

1. **From Admin Panel (Recommended)**: Open `/admin/templates` → click **Add template**, set the `slug`, Bangla/English names & descriptions, `shop_type` (`fashion`, `cosmetics`, `food`, `gadgets`, `jewellery`, `kids`, `grocery`, `gifts`), `base_price`, `default_config` JSON, and admin-only `prompt_snippet`. Save and toggle **Active** — it appears immediately on `/templates`.
2. **Custom Demo Catalog/Illustrations (Optional)**: Add category demo products in `src/templates/demoCatalog.ts` or new SVG shapes in `src/templates/illustrations.tsx` if introducing a brand-new `shop_type`.

## How to Edit the Master AI Build Prompt

1. Sign in as **Owner** at `/admin/login`.
2. Open **Settings** (`/admin/settings`) and scroll to **Master AI Build Prompt Template**.
3. Edit the prompt text while keeping supported placeholders (`{{order_code}}`, `{{business_name}}`, `{{tagline}}`, `{{business_type}}`, `{{template_name}}`, `{{template_snippet}}`, `{{brand_colors}}`, `{{fonts}}`, `{{logo_url}}`, `{{hero}}`, `{{home_sections}}`, `{{pages}}`, `{{categories}}`, `{{sample_products}}`, `{{features_list}}`, `{{feature_snippets}}`, `{{payment_methods_for_site}}`, `{{delivery_zones}}`, `{{contact_info}}`, `{{social_links}}`, `{{languages}}`, `{{domain}}`, `{{policies}}`, `{{customer_notes}}`, `{{uploads}}`).
4. Save settings. All new orders will use the updated master template, and existing orders can use **Regenerate** on their Build Prompt tab.

## Cloudflare Deployment

- **Build command**: `npm run cf:build` (`opennextjs-cloudflare build`)
- **Deploy command**: `npx wrangler deploy` (configured via `wrangler.jsonc` and `open-next.config.ts`)
- **Required Cloudflare environment variables / secrets**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `SUPABASE_SECRET_KEY` *(secret)*
  - `NEXT_PUBLIC_SITE_URL`
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
  - `TURNSTILE_SECRET_KEY` *(secret)*
  - `RESEND_API_KEY` *(secret)*
  - `RESEND_FROM_EMAIL`
  - `ORDER_ALERT_EMAIL`
  - `META_CAPI_ACCESS_TOKEN` *(secret, optional if configured in Admin Settings)*
