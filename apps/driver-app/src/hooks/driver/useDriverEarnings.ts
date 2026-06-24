"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { EscrowTransaction, Payout } from "@campus-ride/types/admin";

export function useDriverEarningsHistory(driverId: string | undefined) {
  return useQuery({
    queryKey: ["driver-earnings-history", driverId],
    enabled: !!driverId,
    queryFn: async (): Promise<EscrowTransaction[]> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("escrow_transactions")
        .select("*, booking:bookings(booking_reference, trip:trips(route:routes(origin_campus, destination_city), departure_date))")
        .eq("driver_id", driverId)
        .order("held_at", { ascending: false });
      if (error) throw error;
      return data as unknown as EscrowTransaction[];
    },
  });
}

export function useDriverPayoutHistory(driverId: string | undefined) {
  return useQuery({
    queryKey: ["driver-payout-history", driverId],
    enabled: !!driverId,
    queryFn: async (): Promise<Payout[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("payouts").select("*").eq("driver_id", driverId).order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Payout[];
    },
  });
}
