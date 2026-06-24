"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Trip } from "@campus-ride/types";

export function useAdminTrips() {
  return useQuery({
    queryKey: ["admin-trips"],
    queryFn: async (): Promise<Trip[]> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("trips")
        .select("*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*)")
        .order("departure_date", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data as unknown as Trip[];
    },
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Trip>) => {
      const supabase = createClient();
      const { error } = await supabase.from("trips").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-trips"] }),
  });
}

export function useUpdateTripStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Trip["status"] }) => {
      const supabase = createClient();
      const { error } = await supabase.from("trips").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-trips"] }),
  });
}

export function useAssignDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tripId, driverId }: { tripId: string; driverId: string }) => {
      const supabase = createClient();
      const { error } = await supabase.from("trips").update({ driver_id: driverId }).eq("id", tripId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-trips"] }),
  });
}
