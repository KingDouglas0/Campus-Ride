"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { Payment } from "@campus-ride/types";
import type { EscrowTransaction, Payout } from "@campus-ride/types/admin";

export function useAdminPayments() {
  return useQuery({
    queryKey: ["admin-payments"],
    queryFn: async (): Promise<Payment[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("payments").select("*, booking:bookings(booking_reference, passenger_full_name)").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data as unknown as Payment[];
    },
  });
}

export function useAdminEscrow() {
  return useQuery({
    queryKey: ["admin-escrow"],
    queryFn: async (): Promise<EscrowTransaction[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("escrow_transactions").select("*, booking:bookings(booking_reference, passenger_full_name)").order("held_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data as unknown as EscrowTransaction[];
    },
  });
}

export function useReleaseEscrow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, releasedBy }: { id: string; releasedBy: string }) => {
      const supabase = createClient();
      const { error } = await supabase.from("escrow_transactions").update({ status: "released", released_at: new Date().toISOString(), released_by: releasedBy }).eq("id", id);
      if (error) throw error;
      await supabase.from("audit_logs").insert({ actor_id: releasedBy, action: "escrow.released", entity_type: "escrow_transaction", entity_id: id });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-escrow"] }),
  });
}

export function useAdminPayouts() {
  return useQuery({
    queryKey: ["admin-payouts"],
    queryFn: async (): Promise<Payout[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("payouts").select("*, driver:drivers(*, user:users(full_name))").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data as unknown as Payout[];
    },
  });
}

export function useReleasePayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, processedBy }: { id: string; processedBy: string }) => {
      const supabase = createClient();
      const { error } = await supabase.from("payouts").update({ status: "paid", paid_at: new Date().toISOString(), processed_by: processedBy }).eq("id", id);
      if (error) throw error;
      await supabase.from("audit_logs").insert({ actor_id: processedBy, action: "payout.released", entity_type: "payout", entity_id: id });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-payouts"] }),
  });
}
