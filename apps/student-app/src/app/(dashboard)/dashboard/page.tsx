"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Ticket, User, ArrowRight, MapPin } from "lucide-react";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { Badge } from "@campus-ride/ui";
import { useAuthStore } from "@/store/useAuthStore";
import { useDashboardStats, useMyBookings } from "@/hooks/useBookings";
import { formatDate, formatNaira, formatTime } from "@campus-ride/utils";

const statCards = [
  { key: "totalTrips", label: "Total Trips", color: "bg-brand-50 text-brand-700" },
  { key: "upcomingTrips", label: "Upcoming Trips", color: "bg-success-50 text-success-600" },
  { key: "completedTrips", label: "Completed Trips", color: "bg-neutral-100 text-neutral-700" },
  { key: "cancelledTrips", label: "Cancelled Trips", color: "bg-danger-50 text-danger-600" },
] as const;

const quickActions = [
  { href: "/trips", icon: Search, label: "Book Trip", desc: "Find your next route" },
  { href: "/bookings", icon: Ticket, label: "My Trips", desc: "View all bookings" },
  { href: "/profile", icon: User, label: "Profile", desc: "Manage your details" },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: stats, isLoading: statsLoading } = useDashboardStats(user?.id);
  const { data: bookings, isLoading: bookingsLoading } = useMyBookings(user?.id);

  const upcoming = bookings?.find((b) => b.status === "confirmed" || b.status === "pending");

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-brand-gradient p-8 text-white shadow-glow">
        <p className="text-sm text-brand-50">Welcome back,</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{user?.full_name ?? "Student"}</h1>
        {upcoming ? (
          <div className="mt-5 inline-flex flex-wrap items-center gap-3 rounded-xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <MapPin className="h-4 w-4" />
            <span className="text-sm font-medium">
              {upcoming.trip?.route?.origin_campus} → {upcoming.trip?.route?.destination_city} ·{" "}
              {upcoming.trip && formatDate(upcoming.trip.departure_date, { weekday: "short", day: "numeric", month: "short" })}
            </span>
          </div>
        ) : (
          <p className="mt-4 text-sm text-brand-50">You have no upcoming trips. Ready to plan your next one?</p>
        )}
      </motion.div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((s, i) => (
          <Card key={s.key}>
            <CardContent className="p-5">
              {statsLoading ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <p className="text-3xl font-bold text-neutral-900">{stats?.[s.key] ?? 0}</p>
              )}
              <p className="mt-1 text-sm text-neutral-500">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickActions.map((a) => (
            <Link key={a.href} href={a.href}>
              <Card className="group transition-all hover:-translate-y-0.5 hover:shadow-elevated">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 group-hover:bg-brand-gradient group-hover:text-white">
                    <a.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900">{a.label}</p>
                    <p className="text-xs text-neutral-500">{a.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">Recent Bookings</h2>
          <Link href="/bookings" className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <Card>
          <CardContent className="divide-y divide-neutral-100 p-0">
            {bookingsLoading ? (
              <div className="space-y-4 p-5">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : bookings && bookings.length > 0 ? (
              bookings.slice(0, 5).map((b) => (
                <div key={b.id} className="flex items-center justify-between p-5">
                  <div>
                    <p className="font-medium text-neutral-900">
                      {b.trip?.route?.origin_campus} → {b.trip?.route?.destination_city}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {b.booking_reference} · {b.trip && formatDate(b.trip.departure_date)} {b.trip && formatTime(b.trip.departure_time)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-neutral-900">{formatNaira(b.amount_paid)}</span>
                    <Badge variant={b.status === "confirmed" ? "success" : b.status === "cancelled" ? "danger" : "neutral"}>
                      {b.status}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-sm text-neutral-500">No bookings yet. Book your first trip!</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
