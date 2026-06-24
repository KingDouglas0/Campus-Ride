"use client";

import Link from "next/link";
import { CalendarClock, CheckCircle2, Wallet, ListChecks, FileText, Car } from "lucide-react";
import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { VerificationBanner } from "@/components/driver/VerificationBanner";
import { KpiCard } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useDriverStore } from "@/store/useDriverStore";
import { useDriverDashboard, useDriverRecentActivity } from "@/hooks/driver/useDriverDashboard";
import { formatNaira, formatDate } from "@campus-ride/utils";

export default function DriverDashboardPage() {
  const { driverUser, driverProfile } = useDriverStore();
  const { data: stats, isLoading } = useDriverDashboard(driverProfile?.id);
  const { data: activity } = useDriverRecentActivity(driverProfile?.id);

  return (
    <>
      <DriverTopbar title="Dashboard" />
      <main className="flex-1 space-y-6 p-5 lg:p-8">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
            {driverUser?.full_name ? `Welcome, ${driverUser.full_name.split(" ")[0]}` : "Welcome"}
          </h2>
          <p className="text-sm text-neutral-500">Here&apos;s what&apos;s happening with your trips.</p>
        </div>

        {driverProfile && !driverProfile.is_verified && <VerificationBanner />}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard label="Assigned Trips" value={String(stats?.assigned_trips ?? 0)} icon={CalendarClock} loading={isLoading} />
          <KpiCard label="Upcoming Trips" value={String(stats?.upcoming_trips ?? 0)} icon={ListChecks} loading={isLoading} />
          <KpiCard label="Completed Trips" value={String(stats?.completed_trips ?? 0)} icon={CheckCircle2} loading={isLoading} />
          <KpiCard label="Total Earnings" value={formatNaira(stats?.total_earnings ?? 0)} icon={Wallet} loading={isLoading} />
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-white">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { href: "/trips", label: "View Trips", icon: CalendarClock },
              { href: "/earnings", label: "Earnings", icon: Wallet },
              { href: "/documents", label: "Documents", icon: FileText },
              { href: "/vehicle", label: "Vehicle", icon: Car },
            ].map((a) => (
              <Link key={a.href} href={a.href}>
                <Card className="transition-all hover:-translate-y-0.5 hover:shadow-elevated">
                  <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10">
                      <a.icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">{a.label}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-white">Recent Activity</h3>
          <Card>
            <CardContent className="divide-y divide-neutral-100 p-0 dark:divide-neutral-800">
              {isLoading ? (
                <div className="space-y-3 p-5">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : activity && activity.length > 0 ? (
                activity.map((t: { id: string; route?: { origin_campus?: string; destination_city?: string }[]; departure_date: string; status: string }) => (
                  <div key={t.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                    <span className="text-neutral-700 dark:text-neutral-300">
                      {t.route?.[0]?.origin_campus} → {t.route?.[0]?.destination_city}
                    </span>
                    <span className="text-xs text-neutral-400">{formatDate(t.departure_date)} · {t.status.replace("_", " ")}</span>
                  </div>
                ))
              ) : (
                <p className="p-8 text-center text-sm text-neutral-400">No trips assigned yet. Check back soon!</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
