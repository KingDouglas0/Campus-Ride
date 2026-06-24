"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { DriverWithRisk } from "@campus-ride/types/admin";

export function useAdminDrivers() {
  return useQuery({
    queryKey: ["admin-drivers"],
    queryFn: async (): Promise<DriverWithRisk[]> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("drivers")
        .select("*, user:users(*), risk:driver_risk_scores(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((d: any) => ({ ...d, risk: d.risk?.[0] ?? null }));
    },
  });
}

export function useAdminDriver(driverId: string | undefined) {
  return useQuery({
    queryKey: ["admin-driver", driverId],
    enabled: !!driverId,
    queryFn: async (): Promise<DriverWithRisk> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("drivers")
        .select("*, user:users(*), risk:driver_risk_scores(*), documents:vehicle_documents(*)")
        .eq("id", driverId)
        .single();
      if (error) throw error;
      return { ...data, risk: data.risk?.[0] ?? null } as DriverWithRisk;
    },
  });
}

export function useUpdateDriverVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ driverId, status, notes, reviewerId }: { driverId: string; status: "approved" | "rejected" | "suspended"; notes?: string; reviewerId: string }) => {
      const supabase = createClient();
      await supabase.from("drivers").update({ is_verified: status === "approved" }).eq("id", driverId);
      await supabase.from("driver_verifications").insert({ driver_id: driverId, reviewed_by: reviewerId, status, notes, reviewed_at: new Date().toISOString() });
      await supabase.from("audit_logs").insert({
        actor_id: reviewerId, action: `driver.${status}`, entity_type: "driver", entity_id: driverId, metadata: { notes },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-drivers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-driver"] });
    },
  });
}
