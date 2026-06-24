-- ============================================================================
-- CAMPUS RIDE — DRIVER APP SCHEMA EXTENSION
-- Run this AFTER supabase/schema.sql AND supabase/admin_schema.sql.
-- Extends the existing shared schema — same Supabase project, same auth,
-- same `users`/`drivers`/`trips`/`bookings` tables. No new database.
-- ============================================================================

create extension if not exists "uuid-ossp";

create type driver_doc_type as enum ('drivers_license', 'nin', 'passport_photo', 'other');
create type assignment_status as enum ('active', 'reassigned', 'cancelled');
create type boarding_status as enum ('pending', 'boarded', 'absent');

-- ----------------------------------------------------------------------------
-- DRIVER DOCUMENTS (personal identity KYC — distinct from vehicle_documents,
-- which already exists in admin_schema.sql for registration/insurance/etc.)
-- ----------------------------------------------------------------------------
create table public.driver_documents (
  id uuid primary key default uuid_generate_v4(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  document_type driver_doc_type not null,
  file_url text not null,
  status verification_status not null default 'pending',
  reviewed_by uuid references public.users(id),
  rejection_reason text,
  created_at timestamptz not null default now()
);
create index idx_driver_documents_driver on public.driver_documents(driver_id);
create index idx_driver_documents_status on public.driver_documents(status);

-- ----------------------------------------------------------------------------
-- TRIP ASSIGNMENTS (audit trail of driver↔trip assignment changes.
-- trips.driver_id remains the single source of truth for the CURRENT
-- assignment; this table is history, so reassignment is never silent.)
-- ----------------------------------------------------------------------------
create table public.trip_assignments (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  driver_id uuid not null references public.drivers(id),
  assigned_by uuid references public.users(id),
  status assignment_status not null default 'active',
  notes text,
  assigned_at timestamptz not null default now()
);
create index idx_trip_assignments_trip on public.trip_assignments(trip_id);
create index idx_trip_assignments_driver on public.trip_assignments(driver_id);

-- Keep trips.driver_id in sync whenever a new active assignment is recorded
create or replace function public.apply_trip_assignment()
returns trigger as $$
begin
  if new.status = 'active' then
    update public.trips set driver_id = new.driver_id where id = new.trip_id;
    update public.trip_assignments set status = 'reassigned'
      where trip_id = new.trip_id and id <> new.id and status = 'active';
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger trg_apply_trip_assignment
  after insert on public.trip_assignments
  for each row execute function public.apply_trip_assignment();

-- ----------------------------------------------------------------------------
-- BOARDING RECORDS (per-passenger boarding/absence marks for a trip)
-- ----------------------------------------------------------------------------
create table public.boarding_records (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  booking_id uuid not null references public.bookings(id),
  status boarding_status not null default 'pending',
  marked_by uuid references public.users(id),
  marked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (trip_id, booking_id)
);
create index idx_boarding_records_trip on public.boarding_records(trip_id);

-- ----------------------------------------------------------------------------
-- Driver-side emergency contact (separate from student_profiles' version)
-- ----------------------------------------------------------------------------
alter table public.drivers add column if not exists emergency_contact_name text;
alter table public.drivers add column if not exists emergency_contact_phone text;
alter table public.drivers add column if not exists emergency_contact_relationship text;
alter table public.drivers add column if not exists date_of_birth date;
alter table public.drivers add column if not exists address text;
alter table public.drivers add column if not exists vehicle_year int;
alter table public.drivers add column if not exists vehicle_color text;

-- ----------------------------------------------------------------------------
-- Widen incidents.category so drivers can report breakdowns/passenger issues
-- (incidents table already exists from admin_schema.sql and already supports
-- driver_id — we're reusing it rather than creating a parallel table)
-- ----------------------------------------------------------------------------
alter table public.incidents drop constraint if exists incidents_category_check;
alter table public.incidents add constraint incidents_category_check
  check (category in ('safety', 'harassment', 'accident', 'vehicle_fault', 'breakdown', 'passenger_issue', 'driver_conduct', 'other'));

-- ----------------------------------------------------------------------------
-- Helper: map the signed-in auth user to their drivers.id row
-- ----------------------------------------------------------------------------
create or replace function public.current_driver_id()
returns uuid as $$
  select id from public.drivers where user_id = auth.uid();
$$ language sql stable security definer;

-- ----------------------------------------------------------------------------
-- Tighten trip status updates: drivers may only update THEIR OWN trips.
-- The broad "trips_admin_update" policy from schema.sql included the
-- 'driver' role for any trip — replace it with an own-trip-only policy.
-- ----------------------------------------------------------------------------
drop policy if exists "trips_admin_update" on public.trips;

create policy "trips_admin_update" on public.trips
  for update using (public.current_user_role() in ('admin', 'super_admin', 'operations_manager'));

create policy "trips_driver_own_update" on public.trips
  for update using (driver_id = public.current_driver_id());

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------
alter table public.driver_documents enable row level security;
alter table public.trip_assignments enable row level security;
alter table public.boarding_records enable row level security;

create policy "driver_documents_owner_all" on public.driver_documents
  for all using (driver_id = public.current_driver_id() or public.is_staff());

create policy "trip_assignments_owner_select" on public.trip_assignments
  for select using (driver_id = public.current_driver_id() or public.is_staff());
create policy "trip_assignments_staff_write" on public.trip_assignments
  for insert with check (public.is_staff());

-- Drivers can see / mark boarding only for trips assigned to them.
-- Passenger contact fields exposed here intentionally stop at name/phone/seat/
-- pickup — payment info and admin notes live in other tables drivers have no
-- policy access to at all, so there's nothing to accidentally over-select.
create policy "boarding_records_driver_own" on public.boarding_records
  for all using (
    exists (select 1 from public.trips t where t.id = trip_id and t.driver_id = public.current_driver_id())
    or public.is_staff()
  );

-- ----------------------------------------------------------------------------
-- Driver dashboard convenience view: assigned/upcoming/completed counts +
-- lifetime earnings, computed from existing trips/escrow tables (no
-- duplicated "payout_history" table — admin_schema.sql's `payouts` and
-- `escrow_transactions` are already driver-scoped and are the source of truth).
-- ----------------------------------------------------------------------------
create or replace view public.driver_dashboard_stats as
select
  d.id as driver_id,
  count(t.id) filter (where t.id is not null) as assigned_trips,
  count(t.id) filter (where t.status in ('scheduled', 'boarding') and t.departure_date >= current_date) as upcoming_trips,
  count(t.id) filter (where t.status = 'completed') as completed_trips,
  coalesce(sum(e.driver_payable) filter (where e.status = 'released'), 0) as total_earnings,
  coalesce(sum(e.driver_payable) filter (where e.status = 'held'), 0) as pending_earnings
from public.drivers d
left join public.trips t on t.driver_id = d.id
left join public.escrow_transactions e on e.driver_id = d.id
group by d.id;

alter view public.driver_dashboard_stats set (security_invoker = true);
