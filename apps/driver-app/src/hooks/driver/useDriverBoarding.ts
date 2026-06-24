"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { ManifestPassenger, BoardingStatus } from "@campus-ride/types/driver";

export function useBoardingManifest(tripId: string | undefined) {
  return useQuery({
    queryKey: ["boarding-manifest", tripId],
    enabled: !!tripId,
    queryFn: async (): Promise<ManifestPassenger[]> => {
      const supabase = createClient();

      const { data: bookings, error } = await supabase
        .from("bookings")
        .select("id, passenger_full_name, passenger_phone, seat_number, trip:trips(pickup_point:pickup_points!trips_pickup_point_id_fkey(name))")
        .eq("trip_id", tripId)
        .in("status", ["confirmed", "completed"]);
      if (error) throw error;

      const { data: records } = await supabase.from("boarding_records").select("booking_id, status").eq("trip_id", tripId);
      const statusMap = new Map((records ?? []).map((r) => [r.booking_id, r.status as BoardingStatus]));

      return (bookings ?? []).map((b: any) => ({
        bookingId: b.id,
        passengerName: b.passenger_full_name,
        phone: b.passenger_phone,
        seatNumber: b.seat_number,
        pickupPoint: b.trip?.pickup_point?.name ?? "—",
        boardingStatus: statusMap.get(b.id) ?? "pending",
      }));
    },
  });
}

export function useMarkBoarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tripId, bookingId, status, markedBy }: { tripId: string; bookingId: string; status: BoardingStatus; markedBy: string }) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("boarding_records")
        .upsert({ trip_id: tripId, booking_id: bookingId, status, marked_by: markedBy, marked_at: new Date().toISOString() }, { onConflict: "trip_id,booking_id" });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["boarding-manifest"] }),
  });
}
