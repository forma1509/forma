# Forma website

A static, responsive storefront for an affordable small-business website service. The template builder generates a customer website brief; **Owner Studio** turns an owner's plain-language change request into a prompt for the AI tool they already use.

## How the owner update flow works

1. Sign in at `/admin.html` with the owner account created in Supabase Auth.
2. Enter a change request and copy the generated prompt into your AI tool.
3. Have the AI edit this project, then review its changes.
4. Push the reviewed changes to the connected GitHub repository.
5. Cloudflare Pages automatically publishes the new commit.

The command screen intentionally does not edit or publish live code. It creates a scoped prompt, records the request in Supabase, and leaves the code review and publish trigger in your hands.

## Supabase setup

1. Create a Supabase project.
2. Run [`supabase/migrations/202612070001_site_foundation.sql`](supabase/migrations/202612070001_site_foundation.sql) in the Supabase SQL Editor.
3. In **Project Settings → API**, copy the project URL and publishable key into [`supabase-config.js`](supabase-config.js). The publishable key is designed to be used in a browser; never put a secret/service-role key in this file.
4. Create the owner user in **Authentication → Users**. Public sign-up is not used.
5. Install the Supabase CLI and link the project, then deploy the Edge Function:

   ```powershell
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy owner-command
   supabase secrets set OWNER_EMAIL=you@example.com
   ```

   The function checks the Supabase session and the `OWNER_EMAIL` allowlist before saving a command. The database service key is used only inside the Edge Function environment.

The `customer_inquiries` table and public insert policy are a foundation for the later order form. The current template builder still generates a brief in the browser; it does not yet submit a paid order.

## GitHub and Cloudflare Pages

1. Create a GitHub repository for this project and push the reviewed files.
2. In Cloudflare, create a **Workers & Pages → Pages** project and connect that GitHub repository.
3. Set the production branch to `main`, build command to `npm run build`, and build output directory to `dist`. The build stages only public website files, keeping the Supabase migration and Edge Function source out of the deployed site assets.
4. Cloudflare provides a `*.pages.dev` address, so you can publish and review the site before buying or connecting a custom domain.
5. Connect a separate preview branch if you want to review changes before production; Cloudflare Pages can create branch preview deployments through the Git integration.

Cloudflare's Git integration deploys commits pushed to the configured branch and creates preview deployments for other branches. Keep secrets out of the Git repository.

## Current scope

- Customer-facing template catalog, filters, responsive layout, and website brief/prompt generator.
- Owner sign-in, command-to-prompt generation, and private command history through a Supabase Edge Function.
- Supabase inquiry table scaffold for a later order workflow.
- Static hosting layout suitable for Cloudflare Pages.
- A small build step that stages only the public website files into `dist/` for deployment.

Prices, coupons, payments, live order submission/management, and domain setup are future steps.
