"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { PickupPoint } from "@campus-ride/types";

export function usePickupPointsForRoute(routeId: string | undefined) {
  return useQuery({
    queryKey: ["pickup-points", routeId],
    enabled: !!routeId,
    queryFn: async (): Promise<PickupPoint[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("pickup_points").select("*").eq("route_id", routeId).eq("is_active", true);
      if (error) throw error;
      return data as PickupPoint[];
    },
  });
}
