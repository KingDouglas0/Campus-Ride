// ============================================================================
// CAMPUS RIDE DRIVER APP — TYPES
// Mirrors supabase/driver_schema.sql. Reuses AppUser, Driver, Trip, Booking
// from types/index.ts and DriverRiskScore, Incident, Payout, EscrowTransaction
// from types/admin.ts — nothing here duplicates the shared schema.
// ============================================================================
import type { AppUser, Driver, Trip, Booking } from "./index";
import type { DriverRiskScore, VerificationStatus } from "./admin";

export type DriverDocType = "drivers_license" | "nin" | "passport_photo" | "other";
export type AssignmentStatus = "active" | "reassigned" | "cancelled";
export type BoardingStatus = "pending" | "boarded" | "absent";

export interface DriverDocument {
  id: string;
  driver_id: string;
  document_type: DriverDocType;
  file_url: string;
  status: VerificationStatus;
  rejection_reason: string | null;
  created_at: string;
}

export interface DriverProfile extends Driver {
  user?: AppUser;
  risk?: DriverRiskScore;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  emergency_contact_relationship: string | null;
  date_of_birth: string | null;
  address: string | null;
  vehicle_year: number | null;
  vehicle_color: string | null;
}

export interface TripAssignment {
  id: string;
  trip_id: string;
  driver_id: string;
  status: AssignmentStatus;
  notes: string | null;
  assigned_at: string;
}

export interface BoardingRecord {
  id: string;
  trip_id: string;
  booking_id: string;
  status: BoardingStatus;
  marked_at: string | null;
  booking?: Booking;
}

export interface DriverTrip extends Trip {
  bookedSeats?: number;
}

export interface DriverDashboardStats {
  driver_id: string;
  assigned_trips: number;
  upcoming_trips: number;
  completed_trips: number;
  total_earnings: number;
  pending_earnings: number;
}

// Passenger view exposed to drivers — intentionally narrow. No payment info,
// no admin notes, no student account details — see boarding_records RLS policy.
export interface ManifestPassenger {
  bookingId: string;
  passengerName: string;
  phone: string;
  seatNumber: string;
  pickupPoint: string;
  boardingStatus: BoardingStatus;
}

export interface OnboardingDraft {
  step: number;
  personal: { fullName: string; dateOfBirth: string; phone: string; email: string } | null;
  vehicle: {
    plateNumber: string;
    model: string;
    year: number;
    capacity: number;
    color: string;
    vehicleType: string;
  } | null;
  documentsUploaded: DriverDocType[];
}
