// ============================================================================
// CAMPUS RIDE — SHARED CONSTANTS
// Cross-cutting values used by 2+ apps. App-specific config (like the admin
// RBAC permission matrix, which only admin-app needs) stays local to that app.
// ============================================================================

export const NIGERIAN_PHONE_REGEX = /^(\+234|0)[789][01]\d{8}$/;

export type VehicleTypeValue = "sienna" | "hiace_bus" | "coaster_bus" | "sedan" | "suv";

export const VEHICLE_TYPES: VehicleTypeValue[] = ["sienna", "hiace_bus", "coaster_bus", "sedan", "suv"];

// Used by admin-app's Create Trip dialog AND driver-app's onboarding vehicle step.
export const VEHICLE_CAPACITY_BY_TYPE: Record<VehicleTypeValue, number> = {
  sienna: 6,
  hiace_bus: 14,
  coaster_bus: 18,
  sedan: 4,
  suv: 6,
};

export type TripStatusValue = "scheduled" | "boarding" | "in_progress" | "completed" | "cancelled";

// Linear order drivers move trips through. Used by driver-app's
// useAdvanceTripStatus AND admin-app's trip status dropdown for validation.
export const TRIP_STATUS_FLOW: TripStatusValue[] = ["scheduled", "boarding", "in_progress", "completed"];

export const NEXT_TRIP_STATUS: Partial<Record<TripStatusValue, TripStatusValue>> = {
  scheduled: "boarding",
  boarding: "in_progress",
  in_progress: "completed",
};

// Used by the shared StatusBadge component (packages/shared-ui) to color-code
// every status enum across bookings, trips, payments, escrow, tickets, drivers.
export const STATUS_BADGE_VARIANT_MAP: Record<string, "default" | "success" | "warning" | "danger" | "neutral"> = {
  approved: "success", confirmed: "success", paid: "success", completed: "success", trusted: "success", resolved: "success", released: "success",
  pending: "warning", scheduled: "warning", processing: "warning", normal: "default", in_progress: "warning", boarding: "warning", held: "warning",
  rejected: "danger", cancelled: "danger", failed: "danger", restricted: "danger", critical: "danger", high: "danger", escalated: "danger",
  warning: "warning", suspended: "danger", investigating: "warning", refunded: "neutral", closed: "neutral", disputed: "danger",
};

// Roles recognized across the whole ecosystem — same enum as the
// Postgres `user_role` type, kept here so every app's RBAC checks agree.
export const STAFF_ROLES = ["admin", "super_admin", "operations_manager", "finance_manager", "support_agent"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export const ALL_ROLES = ["student", "driver", ...STAFF_ROLES] as const;
