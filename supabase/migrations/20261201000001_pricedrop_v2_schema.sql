-- PriceDrop 2.0 Schema Migration (Idempotent for both fresh and existing databases)
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists pgcrypto;

-- 1. Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null,
  name text not null,
  current_price numeric(12, 2) not null check (current_price >= 0),
  currency text not null default 'USD',
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add PriceDrop 2.0 columns safely if migrating from v1
alter table public.products
  add column if not exists normalized_url text,
  add column if not exists domain text,
  add column if not exists previous_price numeric(12, 2) check (previous_price >= 0),
  add column if not exists original_price numeric(12, 2) check (original_price >= 0),
  add column if not exists lowest_price numeric(12, 2) check (lowest_price >= 0),
  add column if not exists highest_price numeric(12, 2) check (highest_price >= 0),
  add column if not exists target_price numeric(12, 2) check (target_price >= 0),
  add column if not exists availability text not null default 'in_stock',
  add column if not exists tracking_status text not null default 'active',
  add column if not exists alerts_enabled boolean not null default true,
  add column if not exists consecutive_failures integer not null default 0,
  add column if not exists last_error text,
  add column if not exists last_checked_at timestamptz,
  add column if not exists last_successful_check_at timestamptz;

-- Backfill new columns for existing v1 rows
update public.products
set
  normalized_url = coalesce(normalized_url, url),
  domain = coalesce(domain, split_part(split_part(url, '://', 2), '/', 1)),
  lowest_price = coalesce(lowest_price, current_price),
  highest_price = coalesce(highest_price, current_price),
  last_successful_check_at = coalesce(last_successful_check_at, updated_at)
where normalized_url is null or domain is null or lowest_price is null or highest_price is null;

alter table public.products
  alter column normalized_url set not null,
  alter column domain set not null;

-- Add check constraints idempotently
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'products_availability_check') then
    alter table public.products
      add constraint products_availability_check
      check (availability in ('in_stock', 'out_of_stock', 'unknown'));
  end if;

  if not exists (select 1 from pg_constraint where conname = 'products_tracking_status_check') then
    alter table public.products
      add constraint products_tracking_status_check
      check (tracking_status in ('active', 'paused', 'error', 'unavailable'));
  end if;

  if not exists (select 1 from pg_constraint where conname = 'products_consecutive_failures_check') then
    alter table public.products
      add constraint products_consecutive_failures_check
      check (consecutive_failures >= 0);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'products_user_normalized_url_key') then
    alter table public.products
      add constraint products_user_normalized_url_key
      unique (user_id, normalized_url);
  end if;
end $$;

create index if not exists idx_products_user_created
  on public.products (user_id, created_at desc);

create index if not exists idx_products_tracking_schedule
  on public.products (tracking_status, last_checked_at asc nulls first)
  where tracking_status in ('active', 'error');

-- 2. Price History table
create table if not exists public.price_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  price numeric(12, 2) not null check (price >= 0),
  currency text not null default 'USD',
  checked_at timestamptz not null default now()
);

create index if not exists idx_price_history_product_checked
  on public.price_history (product_id, checked_at desc);

-- 3. Notification Preferences table
create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_enabled boolean not null default true,
  notify_on_any_drop boolean not null default true,
  notify_on_target_price boolean not null default true,
  min_drop_percentage numeric(5, 2) not null default 1.00 check (min_drop_percentage >= 0 and min_drop_percentage <= 100),
  digest_frequency text not null default 'instant' check (digest_frequency in ('instant', 'daily', 'off')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Notifications table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  type text not null check (type in ('price_drop', 'target_reached', 'all_time_low')),
  old_price numeric(12, 2) not null check (old_price >= 0),
  new_price numeric(12, 2) not null check (new_price >= 0),
  currency text not null default 'USD',
  delivery_status text not null default 'pending' check (delivery_status in ('pending', 'sent', 'failed', 'skipped')),
  delivery_channel text not null default 'email',
  error_message text,
  idempotency_key text not null unique,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, created_at desc);

create index if not exists idx_notifications_product_id
  on public.notifications (product_id);

-- 5. Price Check Logs table (observability for scheduled & manual checks)
create table if not exists public.price_check_logs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  run_id uuid not null,
  status text not null check (status in ('success', 'failed', 'skipped')),
  extracted_price numeric(12, 2),
  error_message text,
  duration_ms integer,
  checked_at timestamptz not null default now()
);

create index if not exists idx_price_check_logs_product_checked
  on public.price_check_logs (product_id, checked_at desc);

-- 6. Cron Locks table (prevents overlapping scheduled jobs)
create table if not exists public.cron_locks (
  job_name text primary key,
  locked_until timestamptz not null,
  locked_by uuid not null,
  updated_at timestamptz not null default now()
);

-- 7. Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.price_history enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.notifications enable row level security;
alter table public.price_check_logs enable row level security;
alter table public.cron_locks enable row level security;

-- Products policies
drop policy if exists "products_select_own" on public.products;
create policy "products_select_own"
  on public.products for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "products_insert_own" on public.products;
create policy "products_insert_own"
  on public.products for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_update_own" on public.products;
create policy "products_update_own"
  on public.products for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_delete_own" on public.products;
create policy "products_delete_own"
  on public.products for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Price history policies
drop policy if exists "price_history_select_own" on public.price_history;
create policy "price_history_select_own"
  on public.price_history for select
  to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = price_history.product_id
        and p.user_id = (select auth.uid())
    )
  );

-- Notification preferences policies
drop policy if exists "notification_prefs_select_own" on public.notification_preferences;
create policy "notification_prefs_select_own"
  on public.notification_preferences for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "notification_prefs_insert_own" on public.notification_preferences;
create policy "notification_prefs_insert_own"
  on public.notification_preferences for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "notification_prefs_update_own" on public.notification_preferences;
create policy "notification_prefs_update_own"
  on public.notification_preferences for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Notifications policies
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Price check logs policies
drop policy if exists "price_check_logs_select_own" on public.price_check_logs;
create policy "price_check_logs_select_own"
  on public.price_check_logs for select
  to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = price_check_logs.product_id
        and p.user_id = (select auth.uid())
    )
  );

-- Explicit grants for authenticated role
grant select, insert, update, delete on public.products to authenticated;
grant select on public.price_history to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
grant select, update on public.notifications to authenticated;
grant select on public.price_check_logs to authenticated;
