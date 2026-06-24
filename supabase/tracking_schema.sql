-- ============================================================================
-- CAMPUS RIDE — GPS TRACKING SCHEMA EXTENSION
-- Run this AFTER schema.sql and admin_schema.sql.
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- TRIP LOCATIONS (GPS pings — one row per location update)
-- ----------------------------------------------------------------------------
create table public.trip_locations (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  latitude numeric(10,6) not null,
  longitude numeric(10,6) not null,
  speed_kmh numeric(5,2),
  heading numeric(5,2),
  recorded_at timestamptz not null default now()
);
create index idx_trip_locations_trip on public.trip_locations(trip_id, recorded_at desc);

-- Auto-expire old pings isn't enforced here (kept simple) — for production,
-- add a scheduled job that deletes rows older than e.g. 7 days.

alter table public.trip_locations enable row level security;

-- Helper: is the current user the driver assigned to this trip?
create or replace function public.is_trip_driver(p_trip_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.trips t
    join public.drivers d on d.id = t.driver_id
    where t.id = p_trip_id and d.user_id = auth.uid()
  );
$$ language sql stable security definer;

-- Students with a booking on the trip + staff can read locations.
create policy "trip_locations_select" on public.trip_locations
  for select using (
    public.is_staff()
    or public.is_trip_driver(trip_id)
    or exists (
      select 1 from public.bookings b
      where b.trip_id = trip_locations.trip_id
        and b.student_id = auth.uid()
        and b.status in ('pending', 'confirmed')
    )
  );

-- Only the assigned driver or staff can insert location pings.
create policy "trip_locations_insert" on public.trip_locations
  for insert with check (public.is_staff() or public.is_trip_driver(trip_id));

-- ----------------------------------------------------------------------------
-- trip_shares already exists in schema.sql (booking_id, share_token,
-- shared_with_phone, expires_at). No changes needed — the public tracking
-- page reads through it via a service-role API route, not direct RLS access,
-- since anonymous (logged-out) visitors can't be granted row-level access.
-- ----------------------------------------------------------------------------
