"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";

export function useAdminVehicles() {
  return useQuery({
    queryKey: ["admin-vehicles"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("drivers")
        .select("id, vehicle_plate_number, vehicle_model, vehicle_type, vehicle_capacity, is_verified, user:users(full_name), documents:vehicle_documents(document_type, status, expiry_date)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
