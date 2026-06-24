"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { RouteEntity } from "@campus-ride/types";

export function useAdminRoutes() {
  return useQuery({
    queryKey: ["admin-routes"],
    queryFn: async (): Promise<RouteEntity[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("routes").select("*").order("origin_campus");
      if (error) throw error;
      return data as RouteEntity[];
    },
  });
}

export function useCreateRoute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<RouteEntity, "id" | "is_active">) => {
      const supabase = createClient();
      const { error } = await supabase.from("routes").insert({ ...payload, is_active: true });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-routes"] }),
  });
}

export function useToggleRouteActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const supabase = createClient();
      const { error } = await supabase.from("routes").update({ is_active: isActive }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-routes"] }),
  });
}
