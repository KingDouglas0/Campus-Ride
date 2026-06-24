"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { AdminKpis, LiveOpsSnapshot } from "@campus-ride/types/admin";

export function useAdminKpis() {
  return useQuery({
    queryKey: ["admin-kpis"],
    queryFn: async (): Promise<AdminKpis> => {
      const supabase = createClient();
      const today = new Date().toISOString().split("T")[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

      const [students, drivers, activeTrips, todaysTrips, cancelledTrips, payments, payouts, tripsSeatData] = await Promise.all([
        supabase.from("users").select("id", { count: "exact", head: true }).eq("role", "student"),
        supabase.from("drivers").select("id", { count: "exact", head: true }),
        supabase.from("trips").select("id", { count: "exact", head: true }).in("status", ["scheduled", "boarding", "in_progress"]),
        supabase.from("trips").select("id", { count: "exact", head: true }).eq("departure_date", today),
        supabase.from("trips").select("id", { count: "exact", head: true }).eq("status", "cancelled"),
        supabase.from("payments").select("amount").eq("status", "paid").gte("created_at", monthStart),
        supabase.from("payouts").select("amount").eq("status", "pending"),
        supabase.from("trips").select("total_seats, available_seats"),
      ]);

      const monthlyRevenue = (payments.data ?? []).reduce((sum, p) => sum + Number(p.amount), 0);
      const pendingPayouts = (payouts.data ?? []).reduce((sum, p) => sum + Number(p.amount), 0);
      const seatRows = tripsSeatData.data ?? [];
      const totalSeats = seatRows.reduce((s, t) => s + t.total_seats, 0);
      const bookedSeats = seatRows.reduce((s, t) => s + (t.total_seats - t.available_seats), 0);

      return {
        totalStudents: students.count ?? 0,
        totalDrivers: drivers.count ?? 0,
        activeTrips: activeTrips.count ?? 0,
        todaysTrips: todaysTrips.count ?? 0,
        monthlyRevenue,
        pendingPayouts,
        cancelledTrips: cancelledTrips.count ?? 0,
        occupancyRate: totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0,
      };
    },
  });
}

export function useLiveOps() {
  return useQuery({
    queryKey: ["admin-live-ops"],
    queryFn: async (): Promise<LiveOpsSnapshot> => {
      const supabase = createClient();
      const today = new Date().toISOString().split("T")[0];
      const [boarding, inTransit, completed] = await Promise.all([
        supabase.from("trips").select("id", { count: "exact", head: true }).eq("status", "boarding"),
        supabase.from("trips").select("id", { count: "exact", head: true }).eq("status", "in_progress"),
        supabase.from("trips").select("id", { count: "exact", head: true }).eq("status", "completed").eq("departure_date", today),
      ]);
      return { boarding: boarding.count ?? 0, inTransit: inTransit.count ?? 0, delayed: 0, completedToday: completed.count ?? 0 };
    },
    refetchInterval: 30000,
  });
}

export function useRevenueSeries() {
  return useQuery({
    queryKey: ["admin-revenue-series"],
    queryFn: async () => {
      const supabase = createClient();
      const since = new Date();
      since.setDate(since.getDate() - 13);
      const { data } = await supabase.from("payments").select("amount, paid_at").eq("status", "paid").gte("paid_at", since.toISOString());

      const byDay: Record<string, number> = {};
      for (const row of data ?? []) {
        const day = row.paid_at?.split("T")[0] ?? "";
        byDay[day] = (byDay[day] ?? 0) + Number(row.amount);
      }
      return Object.entries(byDay).map(([date, total]) => ({ date, total })).sort((a, b) => a.date.localeCompare(b.date));
    },
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ["admin-recent-activity"],
    queryFn: async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("audit_logs")
        .select("*, actor:users(full_name)")
        .order("created_at", { ascending: false })
        .limit(10);
      return data ?? [];
    },
  });
}
