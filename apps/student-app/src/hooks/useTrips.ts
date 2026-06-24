"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Trip, TripSearchFilters } from "@campus-ride/types";

async function searchTrips(filters: TripSearchFilters): Promise<Trip[]> {
  const supabase = createClient();

  let query = supabase
    .from("trips")
    .select(
      `*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*), dropoff_point:pickup_points!trips_dropoff_point_id_fkey(*)`,
    )
    .eq("status", "scheduled")
    .gte("departure_date", new Date().toISOString().split("T")[0])
    .order("departure_date", { ascending: true });

  if (filters.originCampus) {
    query = query.eq("route.origin_campus", filters.originCampus);
  }
  if (filters.travelDate) {
    query = query.eq("departure_date", filters.travelDate);
  }
  if (filters.minSeats) {
    query = query.gte("available_seats", filters.minSeats);
  }

  const { data, error } = await query;
  if (error) throw error;

  let results = (data ?? []) as unknown as Trip[];
  if (filters.destinationCity) {
    results = results.filter((t) => t.route?.destination_city === filters.destinationCity);
  }
  return results;
}

export function useTrips(filters: TripSearchFilters) {
  return useQuery({
    queryKey: ["trips", filters],
    queryFn: () => searchTrips(filters),
  });
}

export function useTrip(tripId: string | undefined) {
  return useQuery({
    queryKey: ["trip", tripId],
    enabled: !!tripId,
    queryFn: async (): Promise<Trip | null> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("trips")
        .select(
          `*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*), dropoff_point:pickup_points!trips_dropoff_point_id_fkey(*)`,
        )
        .eq("id", tripId)
        .single();
      if (error) throw error;
      return data as unknown as Trip;
    },
  });
}

export function useTripBookedSeats(tripId: string | undefined) {
  return useQuery({
    queryKey: ["trip-booked-seats", tripId],
    enabled: !!tripId,
    queryFn: async (): Promise<string[]> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("bookings")
        .select("seat_number")
        .eq("trip_id", tripId)
        .in("status", ["pending", "confirmed"]);
      if (error) throw error;
      return (data ?? []).map((b) => b.seat_number);
    },
  });
}
