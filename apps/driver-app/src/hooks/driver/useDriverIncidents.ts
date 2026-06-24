"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Incident } from "@campus-ride/types/admin";

export function useDriverIncidents(userId: string | undefined) {
  return useQuery({
    queryKey: ["driver-incidents", userId],
    enabled: !!userId,
    queryFn: async (): Promise<Incident[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("incidents").select("*").eq("reported_by", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Incident[];
    },
  });
}

export function useReportIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      reportedBy: string; driverId: string; tripId?: string;
      category: "accident" | "breakdown" | "passenger_issue" | "safety" | "other";
      severity: "low" | "medium" | "high" | "critical";
      description: string;
    }) => {
      const supabase = createClient();
      const incidentNumber = `INC-${Date.now().toString(36).toUpperCase()}`;
      const { error } = await supabase.from("incidents").insert({
        incident_number: incidentNumber,
        reported_by: payload.reportedBy,
        driver_id: payload.driverId,
        trip_id: payload.tripId ?? null,
        category: payload.category,
        severity: payload.severity,
        description: payload.description,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver-incidents"] }),
  });
}
