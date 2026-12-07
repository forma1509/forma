-- Forma V2 Upgrade: Client profiles, 3-tier quota packages, coupons/domain discounts,
-- branded payment methods, automated SMS payment logs, and receipt metadata.

-- 1. Extend packages with domain inclusion, after-sales service months, feature quotas & overages
alter table public.packages
  add column if not exists includes_domain boolean not null default false,
  add column if not exists domain_addon_price integer not null default 1000 check (domain_addon_price >= 0),
  add column if not exists after_service_months integer not null default 0 check (after_service_months >= 0),
  add column if not exists included_feature_limit integer not null default 20 check (included_feature_limit >= 0),
  add column if not exists custom_feature_limit integer not null default 0 check (custom_feature_limit >= 0),
  add column if not exists extra_feature_price integer not null default 300 check (extra_feature_price >= 0),
  add column if not exists custom_feature_price integer not null default 500 check (custom_feature_price >= 0);

-- Safely transition legacy starter/business packages if present
update public.packages
set slug = 'basic'
where slug = 'starter'
  and not exists (select 1 from public.packages p2 where p2.slug = 'basic');

update public.packages
set is_active = false
where slug in ('starter', 'business');

-- 2. Extend payment_methods with brand color (e.g. #E2136E for bKash, #ED1C24 for Nagad)
alter table public.payment_methods
  add column if not exists brand_color text not null default '#121829';

-- 3. Client profiles (Email, Google OAuth, or BD Phone login)
create table if not exists public.client_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  whatsapp text not null default '',
  email text,
  business_name text not null default '',
  district text not null default '',
  auth_provider text not null default 'email' check (auth_provider in ('email', 'google', 'phone')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_client_profiles_phone on public.client_profiles (phone);
create index if not exists idx_client_profiles_email on public.client_profiles (email);

-- 4. Coupons & Domain Discounts
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null default '',
  discount_type text not null default 'fixed' check (discount_type in ('fixed', 'percent')),
  discount_value integer not null default 0 check (discount_value >= 0),
  applies_to text not null default 'all' check (applies_to in ('all', 'domain', 'package')),
  min_order_amount integer not null default 0 check (min_order_amount >= 0),
  max_uses integer,
  used_count integer not null default 0 check (used_count >= 0),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_coupons_code_active on public.coupons (upper(code), is_active);

-- 5. Automated Payment SMS Logs (for bKash / Nagad / Rocket TrxID auto-verification)
create table if not exists public.payment_sms_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'unknown' check (provider in ('bkash', 'nagad', 'rocket', 'unknown')),
  raw_message text not null,
  parsed_trxid text not null default '',
  parsed_amount integer not null default 0 check (parsed_amount >= 0),
  parsed_sender text not null default '',
  matched_order_id uuid references public.orders(id) on delete set null,
  status text not null default 'unmatched' check (status in ('unmatched', 'matched', 'ignored')),
  received_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_sms_trxid on public.payment_sms_logs (upper(parsed_trxid));

-- 6. Extend orders for client ownership, domain fee, coupon, custom features, and receipt number
alter table public.orders
  add column if not exists client_user_id uuid references auth.users(id) on delete set null,
  add column if not exists domain_fee integer not null default 0 check (domain_fee >= 0),
  add column if not exists coupon_code text,
  add column if not exists custom_features jsonb not null default '[]'::jsonb,
  add column if not exists receipt_number text;

create index if not exists idx_orders_client_user on public.orders (client_user_id, created_at desc);

-- updated_at triggers on new tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array['client_profiles', 'coupons', 'payment_sms_logs'] loop
    execute format('drop trigger if exists trg_set_updated_at on public.%I;', tbl);
    execute format(
      'create trigger trg_set_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl
    );
  end loop;
end $$;

-- Enable RLS
alter table public.client_profiles enable row level security;
alter table public.coupons enable row level security;
alter table public.payment_sms_logs enable row level security;

-- Client profiles RLS
drop policy if exists client_profiles_self_select on public.client_profiles;
create policy client_profiles_self_select on public.client_profiles
  for select to authenticated using (auth.uid() = user_id or public.is_admin());

drop policy if exists client_profiles_self_insert on public.client_profiles;
create policy client_profiles_self_insert on public.client_profiles
  for insert to authenticated with check (auth.uid() = user_id or public.is_admin());

drop policy if exists client_profiles_self_update on public.client_profiles;
create policy client_profiles_self_update on public.client_profiles
  for update to authenticated using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

-- Allow authenticated clients to view orders tied to their account
drop policy if exists orders_client_own_select on public.orders;
create policy orders_client_own_select on public.orders
  for select to authenticated using (client_user_id = auth.uid());

-- Coupons RLS: public can validate active coupons; admin can manage all
drop policy if exists coupons_public_select on public.coupons;
create policy coupons_public_select on public.coupons
  for select to anon, authenticated using (is_active = true or public.is_admin());

drop policy if exists coupons_admin_write on public.coupons;
create policy coupons_admin_write on public.coupons
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Payment SMS logs RLS: admins only (webhooks write via service_role)
drop policy if exists payment_sms_logs_admin_all on public.payment_sms_logs;
create policy payment_sms_logs_admin_all on public.payment_sms_logs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Grants
grant all privileges on public.client_profiles, public.coupons, public.payment_sms_logs to service_role;
grant select on public.coupons to anon, authenticated;
grant select, insert, update, delete on public.client_profiles, public.coupons, public.payment_sms_logs to authenticated;
