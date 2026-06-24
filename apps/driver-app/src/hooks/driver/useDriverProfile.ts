"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { DriverProfile } from "@campus-ride/types/driver";

export function useDriverProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ["driver-profile", userId],
    enabled: !!userId,
    queryFn: async (): Promise<DriverProfile | null> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("drivers")
        .select("*, user:users(*), risk:driver_risk_scores(*)")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return { ...data, risk: (data as any).risk?.[0] ?? null } as DriverProfile;
    },
  });
}

export function useUpdateDriverProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ driverId, userId, payload }: { driverId: string; userId: string; payload: Record<string, unknown> }) => {
      const supabase = createClient();
      const { userFields, driverFields } = Object.entries(payload).reduce(
        (acc, [k, v]) => {
          if (["phone", "email"].includes(k)) acc.userFields[k] = v;
          else acc.driverFields[k] = v;
          return acc;
        },
        { userFields: {} as Record<string, unknown>, driverFields: {} as Record<string, unknown> },
      );
      if (Object.keys(userFields).length) await supabase.from("users").update(userFields).eq("id", userId);
      if (Object.keys(driverFields).length) await supabase.from("drivers").update(driverFields).eq("id", driverId);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver-profile"] }),
  });
}
