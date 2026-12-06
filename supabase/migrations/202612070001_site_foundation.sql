-- Forma's first hosted data model: customer inquiries and owner command history.
-- Run this in the Supabase SQL editor for the project before enabling the live site.

create table if not exists public.customer_inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  business_name text not null,
  template_id text not null,
  brief jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'reviewing', 'quoted', 'in_progress', 'delivered', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.owner_command_history (
  id uuid primary key default gen_random_uuid(),
  owner_email text not null,
  command text not null check (length(command) between 4 and 2000),
  created_at timestamptz not null default now()
);

alter table public.customer_inquiries enable row level security;
alter table public.owner_command_history enable row level security;

-- Customer submissions are allowed through the public website, but are never
-- readable or editable from the public client. Owners can manage them in Supabase.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'customer_inquiries'
      and policyname = 'public_customer_submit'
  ) then
    create policy public_customer_submit on public.customer_inquiries
      for insert to anon, authenticated
      with check (
        length(trim(customer_name)) between 1 and 120 and
        length(trim(email)) between 3 and 320 and
        length(trim(business_name)) between 1 and 160 and
        length(trim(template_id)) between 1 and 80
      );
  end if;
end $$;

grant insert on public.customer_inquiries to anon, authenticated;

-- Command history is accessed only by the owner-command Edge Function using
-- the service role after it validates the signed-in owner's email.
revoke all on public.owner_command_history from anon, authenticated;
grant all on public.owner_command_history to service_role;
revoke all on public.customer_inquiries from anon, authenticated;
grant insert on public.customer_inquiries to anon, authenticated;

