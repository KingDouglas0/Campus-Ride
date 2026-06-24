"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { DriverSidebar } from "@/components/driver/DriverSidebar";
import { DriverBottomNav } from "@/components/driver/DriverBottomNav";
import { useDriverStore } from "@/store/useDriverStore";
import { createClient } from "@campus-ride/api/supabase/client";

export default function DriverRootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { setDriverUser, setDriverProfile, setLoading, isLoading } = useDriverStore();
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/login?redirectTo=/");
        return;
      }
      const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();

      if (!profile || (profile.role !== "driver" && !["admin", "super_admin"].includes(profile.role))) {
        setDenied(true);
        setLoading(false);
        return;
      }

      setDriverUser(profile);

      const { data: driverRow } = await supabase
        .from("drivers")
        .select("*, user:users(*), risk:driver_risk_scores(*)")
        .eq("user_id", authUser.id)
        .maybeSingle();

      setDriverProfile(driverRow ? { ...driverRow, risk: (driverRow as any).risk?.[0] ?? null } : null);
      setLoading(false);
    }

    load();
  }, [router, setDriverUser, setDriverProfile, setLoading]);

  if (denied) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-neutral-50 px-6 text-center dark:bg-neutral-950">
        <ShieldOff className="h-10 w-10 text-danger-500" />
        <h1 className="text-lg font-semibold text-neutral-900 dark:text-white">Driver Access Only</h1>
        <p className="max-w-sm text-sm text-neutral-500">
          This area is for registered drivers. If you applied to drive for Campus Ride, contact support if your account isn&apos;t showing as a driver yet.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-neutral-50 dark:bg-neutral-950" />;
  }

  return (
    <div className="flex min-h-screen bg-neutral-50/50 dark:bg-neutral-950">
      <DriverSidebar />
      <div className="flex flex-1 flex-col pb-16 lg:pb-0">{children}</div>
      <DriverBottomNav />
    </div>
  );
}
