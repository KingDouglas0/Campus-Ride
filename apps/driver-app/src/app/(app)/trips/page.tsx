"use client";

import Link from "next/link";
import { MapPin, Calendar, Clock, Users } from "lucide-react";
import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useDriverStore } from "@/store/useDriverStore";
import { useDriverTrips } from "@/hooks/driver/useDriverTrips";
import { formatDate, formatNaira, formatTime } from "@campus-ride/utils";

export default function DriverTripsPage() {
  const { driverProfile } = useDriverStore();
  const { data: trips, isLoading } = useDriverTrips(driverProfile?.id);

  return (
    <>
      <DriverTopbar title="My Trips" />
      <main className="flex-1 space-y-4 p-5 lg:p-8">
        {isLoading ? (
          [1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)
        ) : trips && trips.length > 0 ? (
          trips.map((trip) => (
            <Link key={trip.id} href={`/trips/${trip.id}`}>
              <Card className="transition-all hover:shadow-elevated">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-neutral-900 dark:text-white">{trip.route?.origin_campus} → {trip.route?.destination_city}</p>
                    <StatusBadge status={trip.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(trip.departure_date)}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {formatTime(trip.departure_time)}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {trip.total_seats - trip.available_seats} passengers</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {trip.pickup_point?.name}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-brand-600">{formatNaira(trip.price)} per seat</p>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <Card><CardContent className="p-10 text-center text-sm text-neutral-400">No trips assigned yet. Admin will assign trips once your verification is complete.</CardContent></Card>
        )}
      </main>
    </>
  );
}
