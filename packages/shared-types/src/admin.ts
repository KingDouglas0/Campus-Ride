// ============================================================================
// CAMPUS RIDE ADMIN — TYPES
// Mirrors supabase/admin_schema.sql
// ============================================================================
import type { AppUser, Trip, Booking, Driver } from "./index";

export type AdminRole = "admin" | "super_admin" | "operations_manager" | "finance_manager" | "support_agent";
export type VerificationStatus = "pending" | "approved" | "rejected" | "suspended";
export type DocumentType = "drivers_license" | "vehicle_registration" | "insurance" | "roadworthiness" | "profile_photo" | "other";
export type RiskTier = "trusted" | "normal" | "warning" | "restricted";
export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketStatus = "open" | "in_progress" | "escalated" | "resolved" | "closed";
export type IncidentSeverity = "low" | "medium" | "high" | "critical";
export type IncidentStatus = "reported" | "investigating" | "resolved" | "closed";
export type PayoutStatus = "pending" | "scheduled" | "processing" | "paid" | "failed";
export type EscrowStatus = "held" | "released" | "refunded" | "disputed";

export interface DriverVerification {
  id: string;
  driver_id: string;
  reviewed_by: string | null;
  status: VerificationStatus;
  notes: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface VehicleDocument {
  id: string;
  driver_id: string;
  document_type: DocumentType;
  file_url: string;
  issued_date: string | null;
  expiry_date: string | null;
  status: VerificationStatus;
}

export interface DriverRiskScore {
  id: string;
  driver_id: string;
  score: number;
  tier: RiskTier;
  completed_trips: number;
  cancelled_trips: number;
  complaint_count: number;
  incident_count: number;
  late_departures: number;
  last_calculated_at: string;
}

export interface DriverWithRisk extends Driver {
  user?: AppUser;
  risk?: DriverRiskScore;
  documents?: VehicleDocument[];
  verification?: DriverVerification;
}

export interface SupportTicket {
  id: string;
  ticket_number: string;
  requester_id: string;
  booking_id: string | null;
  assigned_to: string | null;
  category: "booking" | "payment" | "safety" | "driver" | "technical" | "general";
  priority: TicketPriority;
  status: TicketStatus;
  subject: string;
  description: string;
  created_at: string;
  requester?: AppUser;
  assignee?: AppUser;
}

export interface SupportTicketReply {
  id: string;
  ticket_id: string;
  author_id: string;
  message: string;
  is_internal_note: boolean;
  created_at: string;
  author?: AppUser;
}

export interface Incident {
  id: string;
  incident_number: string;
  reported_by: string;
  trip_id: string | null;
  driver_id: string | null;
  booking_id: string | null;
  category: "safety" | "harassment" | "accident" | "vehicle_fault" | "driver_conduct" | "other";
  severity: IncidentSeverity;
  status: IncidentStatus;
  description: string;
  assigned_to: string | null;
  resolution_notes: string | null;
  created_at: string;
}

export interface EscrowTransaction {
  id: string;
  booking_id: string;
  payment_id: string | null;
  driver_id: string | null;
  amount: number;
  platform_fee: number;
  driver_payable: number;
  status: EscrowStatus;
  held_at: string;
  released_at: string | null;
  booking?: Booking;
}

export interface Payout {
  id: string;
  payout_reference: string;
  driver_id: string;
  amount: number;
  status: PayoutStatus;
  scheduled_for: string | null;
  paid_at: string | null;
  bank_name: string | null;
  account_number: string | null;
  account_name: string | null;
  created_at: string;
  driver?: DriverWithRisk;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor?: AppUser;
}

export interface AdminKpis {
  totalStudents: number;
  totalDrivers: number;
  activeTrips: number;
  todaysTrips: number;
  monthlyRevenue: number;
  pendingPayouts: number;
  cancelledTrips: number;
  occupancyRate: number;
}

export interface LiveOpsSnapshot {
  boarding: number;
  inTransit: number;
  delayed: number;
  completedToday: number;
}

export interface ManifestRow {
  passengerName: string;
  phone: string;
  pickupPoint: string;
  seatNumber: string;
  bookingReference: string;
}
