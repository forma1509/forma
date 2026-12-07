-- Forma core database schema
-- Supersedes prototype tables if present and establishes the full Forma v1 data model.

create extension if not exists pgcrypto;

-- Clean up prototype tables if unused from earlier prototype
drop table if exists public.customer_inquiries cascade;
drop table if exists public.owner_command_history cascade;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Admin profiles
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'staff' check (role in ('owner', 'staff')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Site & system settings (public keys exposed via public_settings view only)
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default 'null'::jsonb,
  is_public boolean not null default false,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Website templates
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_bn text not null,
  name_en text not null,
  description_bn text not null default '',
  description_en text not null default '',
  shop_type text not null,
  style_tags text[] not null default '{}',
  thumbnail text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  default_config jsonb not null default '{}'::jsonb,
  options_schema jsonb not null default '{}'::jsonb,
  included_pages text[] not null default '{}',
  base_price integer not null default 0 check (base_price >= 0),
  prompt_snippet text not null default '',
  is_active boolean not null default true,
  is_featured boolean not null default false,
  is_new boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Features & add-ons
create table if not exists public.features (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_bn text not null,
  name_en text not null,
  description_bn text not null default '',
  description_en text not null default '',
  group_key text not null,
  icon text not null default 'check',
  addon_price integer not null default 0 check (addon_price >= 0),
  prompt_snippet text not null default '',
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Packages
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_bn text not null,
  name_en text not null,
  description_bn text not null default '',
  description_en text not null default '',
  price integer not null default 0 check (price >= 0),
  delivery_days integer not null default 5 check (delivery_days > 0),
  is_highlighted boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Package included features
create table if not exists public.package_features (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  feature_id uuid not null references public.features(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (package_id, feature_id)
);

-- 7. Payment methods
create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  logo_url text,
  account_number text not null default '',
  account_type text not null default 'Personal',
  instructions_bn text not null default '',
  instructions_en text not null default '',
  require_trxid boolean not null default true,
  require_screenshot boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Customizer drafts (accessed only through server routes)
create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  draft_token text not null unique,
  template_id uuid references public.templates(id) on delete set null,
  phone text,
  config jsonb not null default '{}'::jsonb,
  features jsonb not null default '[]'::jsonb,
  expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Order code sequence counter per YYMM
create table if not exists public.order_counters (
  yymm text primary key,
  last_seq integer not null default 0
);

create or replace function public.generate_order_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_yymm text := to_char(now() at time zone 'Asia/Dhaka', 'YYMM');
  v_seq integer;
begin
  insert into public.order_counters (yymm, last_seq)
  values (v_yymm, 1)
  on conflict (yymm) do update
    set last_seq = public.order_counters.last_seq + 1
  returning last_seq into v_seq;

  return 'FM-' || v_yymm || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

-- 10. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique default public.generate_order_code(),
  customer_name text not null,
  phone text not null,
  whatsapp text not null default '',
  email text,
  district text not null default '',
  preferred_contact_time text not null default '',
  business_name text not null,
  business_type text not null default '',
  template_id uuid references public.templates(id) on delete set null,
  package_id uuid references public.packages(id) on delete set null,
  config jsonb not null default '{}'::jsonb,
  domain_choice text not null default 'need_domain' check (domain_choice in ('has_domain', 'need_domain')),
  domain_name text,
  domain_suggestions text[] not null default '{}',
  subtotal integer not null default 0 check (subtotal >= 0),
  addons_total integer not null default 0 check (addons_total >= 0),
  discount_total integer not null default 0 check (discount_total >= 0),
  total integer not null default 0 check (total >= 0),
  advance_amount integer not null default 0 check (advance_amount >= 0),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'submitted', 'verified', 'rejected', 'pay_later')),
  status text not null default 'new'
    check (status in ('new', 'payment_pending', 'advance_verified', 'in_progress', 'review', 'delivered', 'cancelled')),
  live_site_url text,
  customer_admin_url text,
  delivered_at timestamptz,
  handover_notes text,
  customer_notes text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  fbclid text,
  fbp text,
  fbc text,
  event_id text,
  track_token text not null default encode(gen_random_bytes(16), 'hex'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status_created_at on public.orders (status, created_at desc);
create index if not exists idx_orders_phone on public.orders (phone);
create index if not exists idx_orders_order_code on public.orders (order_code);

-- 11. Order features snapshot
create table if not exists public.order_features (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  feature_id uuid not null references public.features(id) on delete restrict,
  price_at_order integer not null default 0 check (price_at_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, feature_id)
);

-- 12. Order payments
create table if not exists public.order_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  method_id uuid references public.payment_methods(id) on delete set null,
  sender_number text not null default '',
  trxid text not null default '',
  amount integer not null default 0 check (amount >= 0),
  screenshot_path text,
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  reject_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Order uploads
create table if not exists public.order_uploads (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  kind text not null check (kind in ('logo', 'product', 'other')),
  storage_path text not null,
  file_name text not null,
  mime_type text not null default '',
  size_bytes integer not null default 0 check (size_bytes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. Order AI build prompts (strictly admin-only)
create table if not exists public.order_prompts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  version integer not null default 1 check (version > 0),
  content text not null,
  source text not null default 'generated' check (source in ('generated', 'edited')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, version)
);

-- 15. Order status history
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  from_status text,
  to_status text not null,
  note text,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 16. Internal admin order notes
create table if not exists public.order_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  body text not null,
  author_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 17. Customer reviews (hidden publicly until published)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business text not null default '',
  photo_url text,
  site_url text,
  rating integer not null default 5 check (rating between 1 and 5),
  body_bn text not null,
  body_en text not null,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 18. FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question_bn text not null,
  question_en text not null,
  answer_bn text not null,
  answer_en text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 19. Editable info/legal pages
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_bn text not null,
  title_en text not null,
  body_bn text not null,
  body_en text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 20. Activity log
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 21. Server rate-limiting table
create table if not exists public.rate_limits (
  id uuid primary key default gen_random_uuid(),
  rate_key text not null unique,
  window_start timestamptz not null default now(),
  hit_count integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatic status history trigger
create or replace function public.log_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_history (order_id, from_status, to_status, note, changed_by)
    values (new.id, null, new.status, 'Order created', auth.uid());
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status then
    insert into public.order_status_history (order_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;

drop trigger if exists trg_orders_status_history on public.orders;
create trigger trg_orders_status_history
  after insert or update on public.orders
  for each row execute function public.log_order_status_change();

-- Attach updated_at trigger across all tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'settings', 'templates', 'features', 'packages', 'package_features',
    'payment_methods', 'drafts', 'orders', 'order_features', 'order_payments',
    'order_uploads', 'order_prompts', 'order_status_history', 'order_notes',
    'reviews', 'faqs', 'pages', 'activity_log', 'rate_limits'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl, tbl
    );
  end loop;
end $$;
