-- Grant schema and table privileges for service_role, anon, and authenticated.
-- RLS policies in 202612070003_forma_rls_and_storage.sql restrict row access.

grant usage on schema public to anon, authenticated, service_role;

-- Service role needs full privileges across all tables, sequences, and functions
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Safe public catalog views and non-sensitive public tables
grant select on public.public_settings to anon, authenticated;
grant select on public.public_templates to anon, authenticated;
grant select on public.public_features to anon, authenticated;
grant select on public.packages to anon, authenticated;
grant select on public.package_features to anon, authenticated;
grant select on public.payment_methods to anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant select on public.faqs to anon, authenticated;
grant select on public.pages to anon, authenticated;

-- Authenticated admins operate through RLS policies (is_admin() / is_owner())
grant select, insert, update, delete on
  public.profiles,
  public.settings,
  public.templates,
  public.features,
  public.packages,
  public.package_features,
  public.payment_methods,
  public.drafts,
  public.orders,
  public.order_features,
  public.order_payments,
  public.order_uploads,
  public.order_prompts,
  public.order_status_history,
  public.order_notes,
  public.reviews,
  public.faqs,
  public.pages,
  public.activity_log
to authenticated;
