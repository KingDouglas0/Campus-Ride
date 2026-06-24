"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { AuditLog } from "@campus-ride/types/admin";

export function useAuditLogs() {
  return useQuery({
    queryKey: ["admin-audit-logs"],
    queryFn: async (): Promise<AuditLog[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("audit_logs").select("*, actor:users(full_name, role)").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data as unknown as AuditLog[];
    },
  });
}
