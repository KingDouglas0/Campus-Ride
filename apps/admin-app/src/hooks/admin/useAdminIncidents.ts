"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Incident } from "@campus-ride/types/admin";

export function useIncidents() {
  return useQuery({
    queryKey: ["admin-incidents"],
    queryFn: async (): Promise<Incident[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("incidents").select("*, reporter:users!incidents_reported_by_fkey(full_name)").order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Incident[];
    },
  });
}

export function useUpdateIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: Incident["status"]; notes?: string }) => {
      const supabase = createClient();
      const { error } = await supabase.from("incidents").update({ status, resolution_notes: notes, resolved_at: status === "resolved" ? new Date().toISOString() : null }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-incidents"] }),
  });
}
