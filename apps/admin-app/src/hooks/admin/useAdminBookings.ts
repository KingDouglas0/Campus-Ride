"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Booking } from "@campus-ride/types";

export function useAdminBookings(search?: string) {
  return useQuery({
    queryKey: ["admin-bookings", search],
    queryFn: async (): Promise<Booking[]> => {
      const supabase = createClient();
      let query = supabase
        .from("bookings")
        .select("*, trip:trips(*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*))")
        .order("created_at", { ascending: false })
        .limit(100);
      if (search) query = query.ilike("booking_reference", `%${search}%`);
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as Booking[];
    },
  });
}

export function useAdminCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bookingId, reason }: { bookingId: string; reason: string }) => {
      const supabase = createClient();
      const { data: booking } = await supabase.from("bookings").select("trip_id").eq("id", bookingId).single();
      await supabase.from("bookings").update({ status: "cancelled", cancellation_reason: reason }).eq("id", bookingId);
      if (booking) await supabase.rpc("increment_available_seats", { p_trip_id: booking.trip_id });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-bookings"] }),
  });
}
