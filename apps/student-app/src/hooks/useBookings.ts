"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Booking, DashboardStats } from "@campus-ride/types";
import { generateBookingReference } from "@campus-ride/utils";

export function useMyBookings(studentId: string | undefined) {
  return useQuery({
    queryKey: ["bookings", studentId],
    enabled: !!studentId,
    queryFn: async (): Promise<Booking[]> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("bookings")
        .select(`*, trip:trips(*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*))`)
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Booking[];
    },
  });
}

export function useDashboardStats(studentId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard-stats", studentId],
    enabled: !!studentId,
    queryFn: async (): Promise<DashboardStats> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("bookings")
        .select("status, trip:trips(departure_date)")
        .eq("student_id", studentId);
      if (error) throw error;

      const rows = (data ?? []) as any[];
      const today = new Date().toISOString().split("T")[0];
      return {
        totalTrips: rows.length,
        upcomingTrips: rows.filter((r) => r.status === "confirmed" && r.trip?.departure_date >= today).length,
        completedTrips: rows.filter((r) => r.status === "completed").length,
        cancelledTrips: rows.filter((r) => r.status === "cancelled").length,
      };
    },
  });
}

interface CreateBookingArgs {
  tripId: string;
  studentId: string;
  seatNumber: string;
  amountPaid: number;
  passenger: {
    fullName: string;
    phone: string;
    email: string;
    nextOfKinName: string;
    nextOfKinPhone: string;
  };
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (args: CreateBookingArgs) => {
      const supabase = createClient();
      const reference = generateBookingReference();

      const { data, error } = await supabase
        .from("bookings")
        .insert({
          booking_reference: reference,
          trip_id: args.tripId,
          student_id: args.studentId,
          seat_number: args.seatNumber,
          passenger_full_name: args.passenger.fullName,
          passenger_phone: args.passenger.phone,
          passenger_email: args.passenger.email,
          next_of_kin_name: args.passenger.nextOfKinName,
          next_of_kin_phone: args.passenger.nextOfKinPhone,
          amount_paid: args.amountPaid,
          status: "pending",
          payment_status: "pending",
        })
        .select()
        .single();

      if (error) throw error;
      return data as Booking;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ bookingId, reason }: { bookingId: string; reason: string }) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("bookings")
        .update({ status: "cancelled", cancellation_reason: reason, cancelled_at: new Date().toISOString() })
        .eq("id", bookingId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}
