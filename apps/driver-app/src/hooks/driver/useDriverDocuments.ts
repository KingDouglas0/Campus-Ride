"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { DriverDocument, DriverDocType } from "@campus-ride/types/driver";
import type { VehicleDocument } from "@campus-ride/types/admin";

export function useDriverDocuments(driverId: string | undefined) {
  return useQuery({
    queryKey: ["driver-documents", driverId],
    enabled: !!driverId,
    queryFn: async (): Promise<DriverDocument[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("driver_documents").select("*").eq("driver_id", driverId).order("created_at", { ascending: false });
      if (error) throw error;
      return data as DriverDocument[];
    },
  });
}

export function useDriverVehicleDocuments(driverId: string | undefined) {
  return useQuery({
    queryKey: ["driver-vehicle-documents", driverId],
    enabled: !!driverId,
    queryFn: async (): Promise<VehicleDocument[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("vehicle_documents").select("*").eq("driver_id", driverId).order("created_at", { ascending: false });
      if (error) throw error;
      return data as VehicleDocument[];
    },
  });
}

// Uploads via secure API route (validates file type, size, ownership server-side)
export function useUploadDriverDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ driverId, documentType, file }: { driverId: string; documentType: DriverDocType; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", documentType);
      formData.append("driverId", driverId);

      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");

      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["driver-documents"] }),
  });
}
