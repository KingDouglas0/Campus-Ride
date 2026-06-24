-- ============================================================================
-- CAMPUS RIDE — PRODUCTION DATABASE SCHEMA (PostgreSQL / Supabase)
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
create type user_role as enum ('student', 'driver', 'admin', 'super_admin');
create type trip_status as enum ('scheduled', 'boarding', 'in_progress', 'completed', 'cancelled');
create type booking_status as enum ('pending', 'confirmed', 'cancelled', 'completed', 'no_show');
create type payment_status as enum ('pending', 'paid', 'failed', 'refunded', 'partially_refunded');
create type vehicle_type as enum ('sienna', 'hiace_bus', 'coaster_bus', 'sedan', 'suv');
create type notification_type as enum (
  'booking_confirmed', 'driver_assigned', 'trip_reminder',
  'trip_completed', 'trip_cancelled', 'refund_processed', 'support_reply'
);

-- ----------------------------------------------------------------------------
-- USERS  (mirrors auth.users — 1:1 extension table)
-- ----------------------------------------------------------------------------
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  phone text unique,
  full_name text not null,
  role user_role not null default 'student',
  avatar_url text,
  is_verified boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_users_role on public.users(role);
create index idx_users_email on public.users(email);

-- ----------------------------------------------------------------------------
-- STUDENT PROFILES
-- ----------------------------------------------------------------------------
create table public.student_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  student_id text unique not null,                 -- e.g. ABUAD-CS-21-0042
  university text not null,
  campus text not null,
  department text,
  level text,                                       -- e.g. "200L"
  emergency_contact_name text,
  emergency_contact_phone text,
  emergency_contact_relationship text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_student_profiles_university on public.student_profiles(university);

-- ----------------------------------------------------------------------------
-- DRIVERS (verified, owns vehicle — company does not own fleet)
-- ----------------------------------------------------------------------------
create table public.drivers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  license_number text unique not null,
  license_expiry date not null,
  vehicle_plate_number text not null,
  vehicle_type vehicle_type not null,
  vehicle_model text not null,
  vehicle_capacity int not null check (vehicle_capacity > 0),
  is_verified boolean not null default false,
  verification_documents jsonb default '[]'::jsonb,
  rating numeric(3,2) default 5.00,
  total_trips int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_drivers_verified on public.drivers(is_verified);

-- ----------------------------------------------------------------------------
-- ROUTES  (campus -> destination city corridor)
-- ----------------------------------------------------------------------------
create table public.routes (
  id uuid primary key default uuid_generate_v4(),
  origin_campus text not null,
  origin_state text not null,
  destination_city text not null,
  destination_state text not null,
  distance_km numeric(6,1),
  estimated_duration_minutes int not null,
  base_price numeric(10,2) not null check (base_price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (origin_campus, destination_city)
);
create index idx_routes_origin on public.routes(origin_campus);
create index idx_routes_destination on public.routes(destination_city);
create index idx_routes_active on public.routes(is_active);

-- ----------------------------------------------------------------------------
-- PICKUP POINTS (per route — origin side and destination side)
-- ----------------------------------------------------------------------------
create table public.pickup_points (
  id uuid primary key default uuid_generate_v4(),
  route_id uuid not null references public.routes(id) on delete cascade,
  name text not null,
  address text not null,
  point_type text not null check (point_type in ('pickup', 'dropoff')),
  latitude numeric(10,6),
  longitude numeric(10,6),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index idx_pickup_points_route on public.pickup_points(route_id);

-- ----------------------------------------------------------------------------
-- TRIPS  (a scheduled instance of a route on a date/time, assigned to a driver)
-- ----------------------------------------------------------------------------
create table public.trips (
  id uuid primary key default uuid_generate_v4(),
  route_id uuid not null references public.routes(id),
  driver_id uuid references public.drivers(id),
  pickup_point_id uuid not null references public.pickup_points(id),
  dropoff_point_id uuid not null references public.pickup_points(id),
  departure_date date not null,
  departure_time time not null,
  estimated_arrival_time time,
  price numeric(10,2) not null check (price >= 0),
  total_seats int not null check (total_seats > 0),
  available_seats int not null check (available_seats >= 0),
  status trip_status not null default 'scheduled',
  vehicle_type vehicle_type not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seats_within_capacity check (available_seats <= total_seats)
);
create index idx_trips_route on public.trips(route_id);
create index idx_trips_date on public.trips(departure_date);
create index idx_trips_status on public.trips(status);
create index idx_trips_driver on public.trips(driver_id);
create index idx_trips_search on public.trips(route_id, departure_date, status);

-- ----------------------------------------------------------------------------
-- BOOKINGS
-- ----------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default uuid_generate_v4(),
  booking_reference text unique not null,           -- e.g. CR-7K2P9X
  trip_id uuid not null references public.trips(id),
  student_id uuid not null references public.users(id),
  seat_number text not null,
  passenger_full_name text not null,
  passenger_phone text not null,
  passenger_email text not null,
  next_of_kin_name text,
  next_of_kin_phone text,
  amount_paid numeric(10,2) not null check (amount_paid >= 0),
  status booking_status not null default 'pending',
  payment_status payment_status not null default 'pending',
  cancellation_reason text,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (trip_id, seat_number)
);
create index idx_bookings_student on public.bookings(student_id);
create index idx_bookings_trip on public.bookings(trip_id);
create index idx_bookings_reference on public.bookings(booking_reference);
create index idx_bookings_status on public.bookings(status);

-- ----------------------------------------------------------------------------
-- TICKETS  (digital ticket tied 1:1 to a confirmed booking)
-- ----------------------------------------------------------------------------
create table public.tickets (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  ticket_number text unique not null,               -- e.g. TKT-2026-000482
  qr_code_payload text not null,                    -- signed payload encoded into QR
  issued_at timestamptz not null default now(),
  is_used boolean not null default false,
  used_at timestamptz
);
create index idx_tickets_booking on public.tickets(booking_id);

-- ----------------------------------------------------------------------------
-- PAYMENTS  (Paystack transaction ledger)
-- ----------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references public.bookings(id),
  student_id uuid not null references public.users(id),
  paystack_reference text unique not null,
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'NGN',
  status payment_status not null default 'pending',
  channel text,                                      -- card, bank_transfer, ussd
  paid_at timestamptz,
  raw_response jsonb,
  created_at timestamptz not null default now()
);
create index idx_payments_booking on public.payments(booking_id);
create index idx_payments_reference on public.payments(paystack_reference);
create index idx_payments_student on public.payments(student_id);

-- ----------------------------------------------------------------------------
-- NOTIFICATIONS
-- ----------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  type notification_type not null,
  title text not null,
  message text not null,
  related_booking_id uuid references public.bookings(id),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_notifications_user on public.notifications(user_id, is_read);

-- ----------------------------------------------------------------------------
-- SUPPORT REQUESTS (safety / customer support)
-- ----------------------------------------------------------------------------
create table public.support_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id),
  booking_id uuid references public.bookings(id),
  category text not null check (category in ('safety', 'payment', 'booking', 'general', 'emergency')),
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_support_user on public.support_requests(user_id);

-- ----------------------------------------------------------------------------
-- TRIP SHARING (live "share my trip" links for safety)
-- ----------------------------------------------------------------------------
create table public.trip_shares (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  share_token text unique not null,
  shared_with_phone text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index idx_trip_shares_token on public.trip_shares(share_token);

-- ----------------------------------------------------------------------------
-- updated_at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_users_updated_at before update on public.users for each row execute function public.set_updated_at();
create trigger trg_student_profiles_updated_at before update on public.student_profiles for each row execute function public.set_updated_at();
create trigger trg_drivers_updated_at before update on public.drivers for each row execute function public.set_updated_at();
create trigger trg_trips_updated_at before update on public.trips for each row execute function public.set_updated_at();
create trigger trg_bookings_updated_at before update on public.bookings for each row execute function public.set_updated_at();
create trigger trg_support_updated_at before update on public.support_requests for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Seat decrement/increment guards (atomic seat management)
-- ----------------------------------------------------------------------------
create or replace function public.decrement_available_seats(p_trip_id uuid)
returns void as $$
begin
  update public.trips
  set available_seats = available_seats - 1
  where id = p_trip_id and available_seats > 0;

  if not found then
    raise exception 'No available seats for trip %', p_trip_id;
  end if;
end;
$$ language plpgsql;

create or replace function public.increment_available_seats(p_trip_id uuid)
returns void as $$
begin
  update public.trips
  set available_seats = least(available_seats + 1, total_seats)
  where id = p_trip_id;
end;
$$ language plpgsql;

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.users enable row level security;
alter table public.student_profiles enable row level security;
alter table public.drivers enable row level security;
alter table public.routes enable row level security;
alter table public.pickup_points enable row level security;
alter table public.trips enable row level security;
alter table public.bookings enable row level security;
alter table public.tickets enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.support_requests enable row level security;
alter table public.trip_shares enable row level security;

-- Helper: current role lookup
create or replace function public.current_user_role()
returns user_role as $$
  select role from public.users where id = auth.uid();
$$ language sql stable security definer;

-- USERS: a user can read/update only their own row; admins read all
-- NOTE: Insert policy allows new users to create their profile row during signup
create policy "users_select_own" on public.users
  for select using (id = auth.uid() or public.current_user_role() in ('admin','super_admin'));
create policy "users_insert_own" on public.users
  for insert with check (id = auth.uid());
create policy "users_update_own" on public.users
  for update using (id = auth.uid());

-- STUDENT PROFILES: owner only (+ admins)
-- Split into separate policies for clarity and proper RLS enforcement
create policy "student_profiles_select_own" on public.student_profiles
  for select using (user_id = auth.uid() or public.current_user_role() in ('admin','super_admin'));
create policy "student_profiles_insert_own" on public.student_profiles
  for insert with check (user_id = auth.uid());
create policy "student_profiles_update_own" on public.student_profiles
  for update using (user_id = auth.uid() or public.current_user_role() in ('admin','super_admin'));

-- ROUTES & PICKUP POINTS: public read, admin write
create policy "routes_public_read" on public.routes for select using (is_active = true or public.current_user_role() in ('admin','super_admin'));
create policy "routes_admin_write" on public.routes for all using (public.current_user_role() in ('admin','super_admin'));
create policy "pickup_points_public_read" on public.pickup_points for select using (true);
create policy "pickup_points_admin_write" on public.pickup_points for all using (public.current_user_role() in ('admin','super_admin'));

-- TRIPS: public read of scheduled trips, admin/driver write
create policy "trips_public_read" on public.trips for select using (true);
create policy "trips_admin_write" on public.trips for insert with check (public.current_user_role() in ('admin','super_admin'));
create policy "trips_admin_update" on public.trips for update using (public.current_user_role() in ('admin','super_admin','driver'));

-- DRIVERS: driver can manage their own row; admins manage all
-- Split into separate policies for proper RLS enforcement
create policy "drivers_select_own" on public.drivers
  for select using (user_id = auth.uid() or public.current_user_role() in ('admin','super_admin','operations_manager','finance_manager','support_agent'));
create policy "drivers_insert_own" on public.drivers
  for insert with check (user_id = auth.uid());
create policy "drivers_update_own" on public.drivers
  for update using (user_id = auth.uid() or public.current_user_role() in ('admin','super_admin','operations_manager','finance_manager'));

-- BOOKINGS: students see only their own; admins see all
-- Students can insert (create booking) and cancel their own bookings
create policy "bookings_owner_select" on public.bookings
  for select using (student_id = auth.uid() or public.current_user_role() in ('admin','super_admin'));
create policy "bookings_owner_insert" on public.bookings
  for insert with check (student_id = auth.uid());
create policy "bookings_owner_cancel" on public.bookings
  for update using (student_id = auth.uid())
  with check (student_id = auth.uid() and status = 'cancelled');
create policy "bookings_admin_all" on public.bookings
  for all using (public.current_user_role() in ('admin','super_admin'));

-- TICKETS: owner of related booking
create policy "tickets_owner_select" on public.tickets
  for select using (
    exists (select 1 from public.bookings b where b.id = tickets.booking_id and b.student_id = auth.uid())
    or public.current_user_role() in ('admin','super_admin')
  );

-- PAYMENTS: owner only
create policy "payments_owner_select" on public.payments
  for select using (student_id = auth.uid() or public.current_user_role() in ('admin','super_admin'));

-- NOTIFICATIONS: owner only
create policy "notifications_owner_all" on public.notifications
  for all using (user_id = auth.uid());

-- SUPPORT REQUESTS: owner only (+ admin)
create policy "support_owner_all" on public.support_requests
  for all using (user_id = auth.uid() or public.current_user_role() in ('admin','super_admin'));

-- TRIP SHARES: owner of the booking
create policy "trip_shares_owner_all" on public.trip_shares
  for all using (
    exists (select 1 from public.bookings b where b.id = trip_shares.booking_id and b.student_id = auth.uid())
  );

-- ============================================================================
-- SEED: a couple of routes + pickup points for local development
-- ============================================================================
insert into public.routes (origin_campus, origin_state, destination_city, destination_state, distance_km, estimated_duration_minutes, base_price)
values
  ('Afe Babalola University (ABUAD)', 'Ekiti', 'Lagos', 'Lagos', 230, 240, 8500),
  ('University of Lagos (UNILAG)', 'Lagos', 'Abuja', 'FCT', 760, 540, 18000),
  ('University of Ibadan (UI)', 'Oyo', 'Benin City', 'Edo', 290, 270, 9500),
  ('Obafemi Awolowo University (OAU)', 'Osun', 'Port Harcourt', 'Rivers', 620, 480, 16000),
  ('Covenant University', 'Ogun', 'Ibadan', 'Oyo', 110, 120, 5500),
  ('Federal University of Technology Akure (FUTA)', 'Ondo', 'Enugu', 'Enugu', 430, 360, 13000);
