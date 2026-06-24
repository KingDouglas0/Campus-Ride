"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Trip, TripStatus } from "@campus-ride/types";

export function useDriverTrips(driverId: string | undefined) {
  return useQuery({
    queryKey: ["driver-trips", driverId],
    enabled: !!driverId,
    queryFn: async (): Promise<Trip[]> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("trips")
        .select("*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*), dropoff_point:pickup_points!trips_dropoff_point_id_fkey(*)")
        .eq("driver_id", driverId)
        .order("departure_date", { ascending: true });
      if (error) throw error;
      return data as unknown as Trip[];
    },
  });
}

export function useDriverTrip(tripId: string | undefined) {
  return useQuery({
    queryKey: ["driver-trip", tripId],
    enabled: !!tripId,
    queryFn: async (): Promise<Trip> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("trips")
        .select("*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*), dropoff_point:pickup_points!trips_dropoff_point_id_fkey(*)")
        .eq("id", tripId)
        .single();
      if (error) throw error;
      return data as unknown as Trip;
    },
  });
}

// Drivers can only ever move a trip forward one step at a time — enforced
// here in addition to the RLS policy that already scopes updates to their own trips.
const NEXT_STATUS: Partial<Record<TripStatus, TripStatus>> = {
  scheduled: "boarding",
  boarding: "in_progress",
  in_progress: "completed",
};

export function useAdvanceTripStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tripId, currentStatus }: { tripId: string; currentStatus: TripStatus }) => {
      const next = NEXT_STATUS[currentStatus];
      if (!next) throw new Error("This trip cannot be advanced further.");
      const supabase = createClient();
      const { error } = await supabase.from("trips").update({ status: next }).eq("id", tripId);
      if (error) throw error;
      return next;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driver-trips"] });
      queryClient.invalidateQueries({ queryKey: ["driver-trip"] });
      queryClient.invalidateQueries({ queryKey: ["driver-dashboard"] });
    },
  });
}
