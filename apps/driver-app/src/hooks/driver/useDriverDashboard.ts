"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { DriverDashboardStats } from "@campus-ride/types/driver";

export function useDriverDashboard(driverId: string | undefined) {
  return useQuery({
    queryKey: ["driver-dashboard", driverId],
    enabled: !!driverId,
    queryFn: async (): Promise<DriverDashboardStats> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("driver_dashboard_stats").select("*").eq("driver_id", driverId).maybeSingle();
      if (error) throw error;
      return (data ?? {
        driver_id: driverId, assigned_trips: 0, upcoming_trips: 0, completed_trips: 0, total_earnings: 0, pending_earnings: 0,
      }) as DriverDashboardStats;
    },
  });
}

export function useDriverRecentActivity(driverId: string | undefined) {
  return useQuery({
    queryKey: ["driver-recent-activity", driverId],
    enabled: !!driverId,
    queryFn: async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("trips")
        .select("id, status, departure_date, route:routes(origin_campus, destination_city)")
        .eq("driver_id", driverId)
        .order("departure_date", { ascending: false })
        .limit(8);
      return data ?? [];
    },
  });
}
