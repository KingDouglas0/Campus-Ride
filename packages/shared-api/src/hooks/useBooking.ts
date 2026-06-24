// ============================================================================
// CAMPUS RIDE — SHARED BOOKING HOOKS
// Centralized booking logic to avoid duplication across apps
// ============================================================================

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedApi } from "./useApi";
import type { Booking, BookingDraft, Trip } from "@campus-ride/types";
import { generateBookingReference } from "@campus-ride/utils";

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
  const { post } = useAuthenticatedApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (args: CreateBookingArgs) => {
      const reference = generateBookingReference();

      const { data, error } = await post<Booking>("/api/bookings", {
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
      });

      if (error) throw new Error(error);
      return data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

export function useMyBookings(studentId: string | undefined) {
  const { get } = useAuthenticatedApi();

  return useQuery({
    queryKey: ["bookings", studentId],
    enabled: !!studentId,
    queryFn: async (): Promise<Booking[]> => {
      const { data, error } = await get<Booking[]>(`/api/bookings?studentId=${studentId}`);
      if (error) throw new Error(error);
      return data ?? [];
    },
  });
}

export function useCancelBooking() {
  const { post } = useAuthenticatedApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ bookingId, reason }: { bookingId: string; reason: string }) => {
      const { error } = await post(`/api/bookings/${bookingId}/cancel`, { reason });
      if (error) throw new Error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

export function useBookingDraft() {
  // Local state management for booking flow
  // This could be migrated to a shared store later
  return {
    tripId: null as string | null,
    seatNumber: null as string | null,
    passenger: null as BookingDraft["passenger"],
    setTrip: (tripId: string) => {},
    setSeat: (seatNumber: string) => {},
    setPassenger: (passenger: BookingDraft["passenger"]) => {},
    reset: () => {},
  };
}