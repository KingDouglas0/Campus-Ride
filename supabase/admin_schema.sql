-- ============================================================================
-- CAMPUS RIDE — ADMIN PLATFORM SCHEMA EXTENSION
-- Run this AFTER supabase/schema.sql. Extends, does not replace, the
-- existing student-app schema. Shared auth, database, and role enum.
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- Extend user_role enum with admin-side roles
-- (student, driver, admin, super_admin already exist — add operational roles)
-- ----------------------------------------------------------------------------
do $$
begin
  alter type user_role add value if not exists 'operations_manager';
  alter type user_role add value if not exists 'finance_manager';
  alter type user_role add value if not exists 'support_agent';
exception when duplicate_object then null;
end $$;

create type verification_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type document_type as enum ('drivers_license', 'vehicle_registration', 'insurance', 'roadworthiness', 'profile_photo', 'other');
create type risk_tier as enum ('trusted', 'normal', 'warning', 'restricted');
create type ticket_priority as enum ('low', 'medium', 'high', 'urgent');
create type ticket_status as enum ('open', 'in_progress', 'escalated', 'resolved', 'closed');
create type incident_severity as enum ('low', 'medium', 'high', 'critical');
create type incident_status as enum ('reported', 'investigating', 'resolved', 'closed');
create type payout_status as enum ('pending', 'scheduled', 'processing', 'paid', 'failed');
create type escrow_status as enum ('held', 'released', 'refunded', 'disputed');

-- ----------------------------------------------------------------------------
-- DRIVER VERIFICATIONS (KYC review trail — one row per review event)
-- ----------------------------------------------------------------------------
create table public.driver_verifications (
  id uuid primary key default uuid_generate_v4(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  reviewed_by uuid references public.users(id),
  status verification_status not null default 'pending',
  notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index idx_driver_verifications_driver on public.driver_verifications(driver_id);
create index idx_driver_verifications_status on public.driver_verifications(status);

-- ----------------------------------------------------------------------------
-- VEHICLE DOCUMENTS (insurance, roadworthiness, registration uploads)
-- ----------------------------------------------------------------------------
create table public.vehicle_documents (
  id uuid primary key default uuid_generate_v4(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  document_type document_type not null,
  file_url text not null,
  issued_date date,
  expiry_date date,
  status verification_status not null default 'pending',
  reviewed_by uuid references public.users(id),
  created_at timestamptz not null default now()
);
create index idx_vehicle_documents_driver on public.vehicle_documents(driver_id);
create index idx_vehicle_documents_expiry on public.vehicle_documents(expiry_date);

-- ----------------------------------------------------------------------------
-- DRIVER RISK SCORES (computed snapshot — see scoring engine notes below)
-- ----------------------------------------------------------------------------
create table public.driver_risk_scores (
  id uuid primary key default uuid_generate_v4(),
  driver_id uuid not null unique references public.drivers(id) on delete cascade,
  score numeric(5,2) not null default 100.00,
  tier risk_tier not null default 'normal',
  completed_trips int not null default 0,
  cancelled_trips int not null default 0,
  complaint_count int not null default 0,
  incident_count int not null default 0,
  late_departures int not null default 0,
  last_calculated_at timestamptz not null default now()
);
create index idx_driver_risk_tier on public.driver_risk_scores(tier);

-- ----------------------------------------------------------------------------
-- SUPPORT TICKETS (extends/relates to existing support_requests if present)
-- ----------------------------------------------------------------------------
create table public.support_tickets (
  id uuid primary key default uuid_generate_v4(),
  ticket_number text unique not null,
  requester_id uuid not null references public.users(id),
  booking_id uuid references public.bookings(id),
  assigned_to uuid references public.users(id),
  category text not null check (category in ('booking', 'payment', 'safety', 'driver', 'technical', 'general')),
  priority ticket_priority not null default 'medium',
  status ticket_status not null default 'open',
  subject text not null,
  description text not null,
  escalated_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_support_tickets_status on public.support_tickets(status);
create index idx_support_tickets_assigned on public.support_tickets(assigned_to);
create index idx_support_tickets_priority on public.support_tickets(priority);

create table public.support_ticket_replies (
  id uuid primary key default uuid_generate_v4(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  author_id uuid not null references public.users(id),
  message text not null,
  is_internal_note boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_ticket_replies_ticket on public.support_ticket_replies(ticket_id);

-- ----------------------------------------------------------------------------
-- INCIDENTS (safety incidents, complaints — separate severity-tracked flow)
-- ----------------------------------------------------------------------------
create table public.incidents (
  id uuid primary key default uuid_generate_v4(),
  incident_number text unique not null,
  reported_by uuid not null references public.users(id),
  trip_id uuid references public.trips(id),
  driver_id uuid references public.drivers(id),
  booking_id uuid references public.bookings(id),
  category text not null check (category in ('safety', 'harassment', 'accident', 'vehicle_fault', 'driver_conduct', 'other')),
  severity incident_severity not null default 'medium',
  status incident_status not null default 'reported',
  description text not null,
  assigned_to uuid references public.users(id),
  resolution_notes text,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_incidents_status on public.incidents(status);
create index idx_incidents_severity on public.incidents(severity);
create index idx_incidents_driver on public.incidents(driver_id);

-- ----------------------------------------------------------------------------
-- ESCROW TRANSACTIONS (funds held against a booking until trip completion)
-- ----------------------------------------------------------------------------
create table public.escrow_transactions (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references public.bookings(id),
  payment_id uuid references public.payments(id),
  driver_id uuid references public.drivers(id),
  amount numeric(10,2) not null check (amount >= 0),
  platform_fee numeric(10,2) not null default 0,
  driver_payable numeric(10,2) not null,
  status escrow_status not null default 'held',
  held_at timestamptz not null default now(),
  released_at timestamptz,
  released_by uuid references public.users(id),
  notes text
);
create index idx_escrow_booking on public.escrow_transactions(booking_id);
create index idx_escrow_status on public.escrow_transactions(status);
create index idx_escrow_driver on public.escrow_transactions(driver_id);

-- ----------------------------------------------------------------------------
-- DRIVER PAYOUTS (aggregated settlements paid out to drivers)
-- ----------------------------------------------------------------------------
create table public.payouts (
  id uuid primary key default uuid_generate_v4(),
  payout_reference text unique not null,
  driver_id uuid not null references public.drivers(id),
  amount numeric(10,2) not null check (amount >= 0),
  status payout_status not null default 'pending',
  escrow_transaction_ids uuid[] not null default '{}',
  scheduled_for date,
  paid_at timestamptz,
  processed_by uuid references public.users(id),
  bank_name text,
  account_number text,
  account_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_payouts_driver on public.payouts(driver_id);
create index idx_payouts_status on public.payouts(status);

-- ----------------------------------------------------------------------------
-- AUDIT LOGS (immutable — insert-only, no update/delete policies granted)
-- ----------------------------------------------------------------------------
create table public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid references public.users(id),
  actor_role user_role,
  action text not null,                 -- e.g. 'driver.approved', 'booking.cancelled', 'payout.released'
  entity_type text not null,             -- e.g. 'driver', 'booking', 'payout'
  entity_id uuid,
  metadata jsonb default '{}'::jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);
create index idx_audit_logs_actor on public.audit_logs(actor_id);
create index idx_audit_logs_entity on public.audit_logs(entity_type, entity_id);
create index idx_audit_logs_action on public.audit_logs(action);
create index idx_audit_logs_created on public.audit_logs(created_at desc);

-- ----------------------------------------------------------------------------
-- ADMIN BROADCASTS (SMS/email/in-app broadcast log)
-- ----------------------------------------------------------------------------
create table public.broadcasts (
  id uuid primary key default uuid_generate_v4(),
  sent_by uuid not null references public.users(id),
  channel text not null check (channel in ('sms', 'email', 'in_app')),
  audience text not null check (audience in ('students', 'drivers', 'all')),
  subject text,
  message text not null,
  recipient_count int not null default 0,
  sent_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- updated_at triggers for new tables
-- ----------------------------------------------------------------------------
create trigger trg_support_tickets_updated_at before update on public.support_tickets for each row execute function public.set_updated_at();
create trigger trg_incidents_updated_at before update on public.incidents for each row execute function public.set_updated_at();
create trigger trg_payouts_updated_at before update on public.payouts for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Driver risk scoring engine (simple weighted recompute function)
-- Score starts at 100, deducted per negative signal, floor 0.
-- Tiers: trusted >= 85, normal >= 60, warning >= 35, restricted < 35
-- ----------------------------------------------------------------------------
create or replace function public.recalculate_driver_risk_score(p_driver_id uuid)
returns void as $$
declare
  v_completed int;
  v_cancelled int;
  v_complaints int;
  v_incidents int;
  v_score numeric(5,2);
  v_tier risk_tier;
begin
  select count(*) into v_completed from public.trips where driver_id = p_driver_id and status = 'completed';
  select count(*) into v_cancelled from public.trips where driver_id = p_driver_id and status = 'cancelled';
  select count(*) into v_complaints from public.support_tickets st
    join public.bookings b on b.id = st.booking_id
    join public.trips t on t.id = b.trip_id
    where t.driver_id = p_driver_id and st.category = 'driver';
  select count(*) into v_incidents from public.incidents where driver_id = p_driver_id;

  v_score := 100
    - (v_cancelled * 4)
    - (v_complaints * 6)
    - (v_incidents * 12)
    + least(v_completed * 0.5, 20);

  v_score := greatest(0, least(100, v_score));

  v_tier := case
    when v_score >= 85 then 'trusted'
    when v_score >= 60 then 'normal'
    when v_score >= 35 then 'warning'
    else 'restricted'
  end;

  insert into public.driver_risk_scores (driver_id, score, tier, completed_trips, cancelled_trips, complaint_count, incident_count, last_calculated_at)
  values (p_driver_id, v_score, v_tier, v_completed, v_cancelled, v_complaints, v_incidents, now())
  on conflict (driver_id) do update set
    score = excluded.score, tier = excluded.tier, completed_trips = excluded.completed_trips,
    cancelled_trips = excluded.cancelled_trips, complaint_count = excluded.complaint_count,
    incident_count = excluded.incident_count, last_calculated_at = excluded.last_calculated_at;
end;
$$ language plpgsql security definer;

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------
alter table public.driver_verifications enable row level security;
alter table public.vehicle_documents enable row level security;
alter table public.driver_risk_scores enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_ticket_replies enable row level security;
alter table public.incidents enable row level security;
alter table public.escrow_transactions enable row level security;
alter table public.payouts enable row level security;
alter table public.audit_logs enable row level security;
alter table public.broadcasts enable row level security;

-- Helper: is the current user staff (any admin-tier role)?
create or replace function public.is_staff()
returns boolean as $$
  select public.current_user_role() in ('admin', 'super_admin', 'operations_manager', 'finance_manager', 'support_agent');
$$ language sql stable security definer;

-- Helper: get current driver ID for the authenticated user
create or replace function public.current_driver_id()
returns uuid as $$
  select id from public.drivers where user_id = auth.uid();
$$ language sql stable security definer;

-- Driver verifications: driver can see their own; staff can manage all
create policy "driver_verifications_driver_select" on public.driver_verifications
  for select using (driver_id = public.current_driver_id() or public.is_staff());
create policy "driver_verifications_staff_all" on public.driver_verifications for all using (public.is_staff());

-- Vehicle documents: driver can see their own; staff can manage all
create policy "vehicle_documents_driver_select" on public.vehicle_documents
  for select using (driver_id = public.current_driver_id() or public.is_staff());
create policy "vehicle_documents_staff_all" on public.vehicle_documents for all using (public.is_staff());

-- Driver risk scores: driver can see their own; staff can read all
create policy "driver_risk_scores_driver_select" on public.driver_risk_scores
  for select using (driver_id = public.current_driver_id() or public.is_staff());
create policy "driver_risk_scores_staff_read" on public.driver_risk_scores for select using (public.is_staff());

create policy "support_tickets_staff_all" on public.support_tickets for all using (public.is_staff());
create policy "support_tickets_owner_select" on public.support_tickets for select using (requester_id = auth.uid());
create policy "support_tickets_owner_insert" on public.support_tickets for insert with check (requester_id = auth.uid());
create policy "support_tickets_driver_select" on public.support_tickets
  for select using (
    exists (select 1 from public.bookings b where b.id = support_tickets.booking_id and b.student_id = auth.uid())
    or exists (select 1 from public.trips t where t.id = (select trip_id from public.bookings where id = support_tickets.booking_id) and t.driver_id = public.current_driver_id())
  );

create policy "ticket_replies_staff_all" on public.support_ticket_replies for all using (public.is_staff());
create policy "ticket_replies_owner_select" on public.support_ticket_replies
  for select using (
    not is_internal_note and exists (select 1 from public.support_tickets t where t.id = ticket_id and t.requester_id = auth.uid())
  );
create policy "ticket_replies_driver_select" on public.support_ticket_replies
  for select using (
    not is_internal_note and exists (
      select 1 from public.support_tickets t
      where t.id = ticket_id
      and exists (select 1 from public.bookings b where b.id = t.booking_id and b.student_id = auth.uid())
    )
  );

create policy "incidents_staff_all" on public.incidents for all using (public.is_staff());
create policy "incidents_reporter_insert" on public.incidents for insert with check (reported_by = auth.uid());
create policy "incidents_reporter_select" on public.incidents for select using (reported_by = auth.uid());
create policy "incidents_driver_select" on public.incidents
  for select using (
    driver_id = public.current_driver_id()
    or exists (select 1 from public.trips t where t.id = incidents.trip_id and t.driver_id = public.current_driver_id())
  );
create policy "incidents_student_select" on public.incidents
  for select using (
    exists (select 1 from public.bookings b where b.id = incidents.booking_id and b.student_id = auth.uid())
  );

create policy "escrow_transactions_driver_select" on public.escrow_transactions
  for select using (driver_id = public.current_driver_id() or public.current_user_role() in ('admin', 'super_admin', 'finance_manager'));
create policy "escrow_finance_all" on public.escrow_transactions
  for all using (public.current_user_role() in ('admin', 'super_admin', 'finance_manager'));

create policy "payouts_driver_select" on public.payouts
  for select using (driver_id = public.current_driver_id() or public.current_user_role() in ('admin', 'super_admin', 'finance_manager'));
create policy "payouts_finance_all" on public.payouts
  for all using (public.current_user_role() in ('admin', 'super_admin', 'finance_manager'));

-- Audit logs: insert-only for staff, no update/delete policy exists for anyone (immutability by omission)
create policy "audit_logs_staff_insert" on public.audit_logs for insert with check (public.is_staff());
create policy "audit_logs_staff_select" on public.audit_logs for select using (public.is_staff());

create policy "broadcasts_staff_all" on public.broadcasts for all using (public.is_staff());
