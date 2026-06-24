// ============================================================================
// CAMPUS RIDE — CORE TYPESCRIPT TYPES
// Mirrors the Supabase schema (supabase/schema.sql)
// ============================================================================

export type UserRole = "student" | "driver" | "admin" | "super_admin";
export type TripStatus = "scheduled" | "boarding" | "in_progress" | "completed" | "cancelled";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
export type VehicleType = "sienna" | "hiace_bus" | "coaster_bus" | "sedan" | "suv";
export type NotificationType =
  | "booking_confirmed"
  | "driver_assigned"
  | "trip_reminder"
  | "trip_completed"
  | "trip_cancelled"
  | "refund_processed"
  | "support_reply";

export interface AppUser {
  id: string;
  email: string;
  phone: string | null;
  full_name: string;
  role: UserRole;
  avatar_url: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentProfile {
  id: string;
  user_id: string;
  student_id: string;
  university: string;
  campus: string;
  department: string | null;
  level: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  emergency_contact_relationship: string | null;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  id: string;
  user_id: string;
  license_number: string;
  license_expiry: string;
  vehicle_plate_number: string;
  vehicle_type: VehicleType;
  vehicle_model: string;
  vehicle_capacity: number;
  is_verified: boolean;
  rating: number;
  total_trips: number;
}

export interface RouteEntity {
  id: string;
  origin_campus: string;
  origin_state: string;
  destination_city: string;
  destination_state: string;
  distance_km: number | null;
  estimated_duration_minutes: number;
  base_price: number;
  is_active: boolean;
}

export interface PickupPoint {
  id: string;
  route_id: string;
  name: string;
  address: string;
  point_type: "pickup" | "dropoff";
  latitude: number | null;
  longitude: number | null;
}

export interface Trip {
  id: string;
  route_id: string;
  driver_id: string | null;
  pickup_point_id: string;
  dropoff_point_id: string;
  departure_date: string;
  departure_time: string;
  estimated_arrival_time: string | null;
  price: number;
  total_seats: number;
  available_seats: number;
  status: TripStatus;
  vehicle_type: VehicleType;
  route?: RouteEntity;
  pickup_point?: PickupPoint;
  dropoff_point?: PickupPoint;
}

export interface Booking {
  id: string;
  booking_reference: string;
  trip_id: string;
  student_id: string;
  seat_number: string;
  passenger_full_name: string;
  passenger_phone: string;
  passenger_email: string;
  next_of_kin_name: string | null;
  next_of_kin_phone: string | null;
  amount_paid: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  cancellation_reason: string | null;
  created_at: string;
  trip?: Trip;
}

export interface Ticket {
  id: string;
  booking_id: string;
  ticket_number: string;
  qr_code_payload: string;
  issued_at: string;
  is_used: boolean;
  booking?: Booking;
}

export interface Payment {
  id: string;
  booking_id: string;
  student_id: string;
  paystack_reference: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  channel: string | null;
  paid_at: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_booking_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface TripSearchFilters {
  originCampus?: string;
  destinationCity?: string;
  travelDate?: string;
  minSeats?: number;
}

export interface DashboardStats {
  totalTrips: number;
  upcomingTrips: number;
  completedTrips: number;
  cancelledTrips: number;
}

export interface BookingDraft {
  tripId: string | null;
  seatNumber: string | null;
  passenger: {
    fullName: string;
    phone: string;
    email: string;
    nextOfKinName: string;
    nextOfKinPhone: string;
  } | null;
  paystackReference: string | null;
}
