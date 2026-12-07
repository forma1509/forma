-- Row-Level Security, helper functions, safe public views, and Storage buckets

-- Helper functions for admin role checks
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = auth.uid()
      and is_active = true
      and role in ('owner', 'staff')
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = auth.uid()
      and is_active = true
      and role = 'owner'
  );
$$;

-- Enable RLS on every table
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'settings', 'templates', 'features', 'packages', 'package_features',
    'payment_methods', 'drafts', 'order_counters', 'orders', 'order_features',
    'order_payments', 'order_uploads', 'order_prompts', 'order_status_history',
    'order_notes', 'reviews', 'faqs', 'pages', 'activity_log', 'rate_limits'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
  end loop;
end $$;

-- Safe public views (strip prompt_snippet and non-public settings)
create or replace view public.public_settings as
  select id, key, value, updated_at
  from public.settings
  where is_public = true;

create or replace view public.public_templates as
  select
    id, slug, name_bn, name_en, description_bn, description_en,
    shop_type, style_tags, thumbnail, gallery, default_config,
    options_schema, included_pages, base_price, is_featured, is_new, sort_order
  from public.templates
  where is_active = true;

create or replace view public.public_features as
  select
    id, slug, name_bn, name_en, description_bn, description_en,
    group_key, icon, addon_price, is_popular, sort_order
  from public.features
  where is_active = true;

grant select on public.public_settings to anon, authenticated;
grant select on public.public_templates to anon, authenticated;
grant select on public.public_features to anon, authenticated;

-- Profiles: admins read; owners manage
drop policy if exists profiles_admin_select on public.profiles;
create policy profiles_admin_select on public.profiles
  for select to authenticated using (public.is_admin());

drop policy if exists profiles_owner_all on public.profiles;
create policy profiles_owner_all on public.profiles
  for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Settings: admins read all; owners write
drop policy if exists settings_admin_select on public.settings;
create policy settings_admin_select on public.settings
  for select to authenticated using (public.is_admin());

drop policy if exists settings_owner_write on public.settings;
create policy settings_owner_write on public.settings
  for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Templates & features: base tables readable/writable only by admins
drop policy if exists templates_admin_all on public.templates;
create policy templates_admin_all on public.templates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists features_admin_all on public.features;
create policy features_admin_all on public.features
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Packages & package_features: public read active; admin manage
drop policy if exists packages_public_select on public.packages;
create policy packages_public_select on public.packages
  for select to anon, authenticated using (is_active = true or public.is_admin());

drop policy if exists packages_admin_write on public.packages;
create policy packages_admin_write on public.packages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists package_features_public_select on public.package_features;
create policy package_features_public_select on public.package_features
  for select to anon, authenticated using (true);

drop policy if exists package_features_admin_write on public.package_features;
create policy package_features_admin_write on public.package_features
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Payment methods: public read active; owner write
drop policy if exists payment_methods_public_select on public.payment_methods;
create policy payment_methods_public_select on public.payment_methods
  for select to anon, authenticated using (is_active = true or public.is_admin());

drop policy if exists payment_methods_owner_write on public.payment_methods;
create policy payment_methods_owner_write on public.payment_methods
  for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Drafts & order_counters & rate_limits: server (service_role) only; admins may inspect drafts
drop policy if exists drafts_admin_select on public.drafts;
create policy drafts_admin_select on public.drafts
  for select to authenticated using (public.is_admin());

-- Orders & order child tables: admins only (public creation/tracking goes through server routes)
drop policy if exists orders_admin_all on public.orders;
create policy orders_admin_all on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_features_admin_all on public.order_features;
create policy order_features_admin_all on public.order_features
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_payments_admin_all on public.order_payments;
create policy order_payments_admin_all on public.order_payments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_uploads_admin_all on public.order_uploads;
create policy order_uploads_admin_all on public.order_uploads
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- CRITICAL: order_prompts has NO public policy at all — strictly admins only
drop policy if exists order_prompts_admin_all on public.order_prompts;
create policy order_prompts_admin_all on public.order_prompts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_status_history_admin_all on public.order_status_history;
create policy order_status_history_admin_all on public.order_status_history
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_notes_admin_all on public.order_notes;
create policy order_notes_admin_all on public.order_notes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Reviews, FAQs, Pages: public read active/published; admin write
drop policy if exists reviews_public_select on public.reviews;
create policy reviews_public_select on public.reviews
  for select to anon, authenticated using (is_published = true or public.is_admin());

drop policy if exists reviews_admin_write on public.reviews;
create policy reviews_admin_write on public.reviews
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists faqs_public_select on public.faqs;
create policy faqs_public_select on public.faqs
  for select to anon, authenticated using (is_active = true or public.is_admin());

drop policy if exists faqs_admin_write on public.faqs;
create policy faqs_admin_write on public.faqs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists pages_public_select on public.pages;
create policy pages_public_select on public.pages
  for select to anon, authenticated using (is_active = true or public.is_admin());

drop policy if exists pages_admin_write on public.pages;
create policy pages_admin_write on public.pages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Activity log: admins read & insert
drop policy if exists activity_log_admin_select on public.activity_log;
create policy activity_log_admin_select on public.activity_log
  for select to authenticated using (public.is_admin());

drop policy if exists activity_log_admin_insert on public.activity_log;
create policy activity_log_admin_insert on public.activity_log
  for insert to authenticated with check (public.is_admin());

-- Storage buckets (public-assets, order-uploads, payment-proofs)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-assets', 'public-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('order-uploads', 'order-uploads', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage policies
drop policy if exists public_assets_read on storage.objects;
create policy public_assets_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-assets');

drop policy if exists public_assets_admin_write on storage.objects;
create policy public_assets_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'public-assets' and public.is_admin())
  with check (bucket_id = 'public-assets' and public.is_admin());

drop policy if exists private_order_uploads_admin_read on storage.objects;
create policy private_order_uploads_admin_read on storage.objects
  for select to authenticated
  using (bucket_id in ('order-uploads', 'payment-proofs') and public.is_admin());
