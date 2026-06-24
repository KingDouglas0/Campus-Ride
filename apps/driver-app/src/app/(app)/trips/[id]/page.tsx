"use client";

import { useParams, useRouter } from "next/navigation";
import { MapPin, Calendar, Clock, Users, ArrowRight } from "lucide-react";
import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { TripStatusTracker } from "@/components/driver/TripStatusTracker";
import { Card, CardContent } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useDriverTrip, useAdvanceTripStatus } from "@/hooks/driver/useDriverTrips";
import { useBoardingManifest } from "@/hooks/driver/useDriverBoarding";
import { formatDate, formatTime } from "@campus-ride/utils";

const ACTION_LABEL: Record<string, string> = {
  scheduled: "Start Boarding",
  boarding: "Depart (Start Trip)",
  in_progress: "Mark Completed",
};

export default function DriverTripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: trip, isLoading } = useDriverTrip(id);
  const { data: manifest } = useBoardingManifest(id);
  const advanceStatus = useAdvanceTripStatus();

  if (isLoading || !trip) return <main className="p-6"><Skeleton className="h-96 w-full rounded-2xl" /></main>;

  const actionLabel = ACTION_LABEL[trip.status];

  return (
    <>
      <DriverTopbar title="Trip Details" />
      <main className="flex-1 space-y-6 p-5 lg:p-8">
        <Card>
          <CardContent className="space-y-5 p-6">
            <div className="flex items-center gap-2 text-lg font-bold text-neutral-900 dark:text-white">
              {trip.route?.origin_campus} <ArrowRight className="h-4 w-4 text-neutral-300" /> {trip.route?.destination_city}
            </div>
            <TripStatusTracker status={trip.status} />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2"><Calendar className="mt-0.5 h-4 w-4 text-brand-500" /><div><p className="text-xs text-neutral-500">Date</p><p className="font-medium text-neutral-900 dark:text-white">{formatDate(trip.departure_date)}</p></div></div>
              <div className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 text-brand-500" /><div><p className="text-xs text-neutral-500">Departure</p><p className="font-medium text-neutral-900 dark:text-white">{formatTime(trip.departure_time)}</p></div></div>
              <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-brand-500" /><div><p className="text-xs text-neutral-500">Pickup</p><p className="font-medium text-neutral-900 dark:text-white">{trip.pickup_point?.name}</p></div></div>
              <div className="flex items-start gap-2"><Users className="mt-0.5 h-4 w-4 text-brand-500" /><div><p className="text-xs text-neutral-500">Passengers</p><p className="font-medium text-neutral-900 dark:text-white">{manifest?.length ?? 0}</p></div></div>
            </div>

            {actionLabel && (
              <Button
                variant="gradient" className="w-full" size="lg"
                isLoading={advanceStatus.isPending}
                onClick={() => advanceStatus.mutate({ tripId: trip.id, currentStatus: trip.status })}
              >
                {actionLabel}
              </Button>
            )}
            {trip.status === "boarding" && (
              <Button variant="outline" className="w-full" onClick={() => router.push(`/boarding?tripId=${trip.id}`)}>
                View Passenger Manifest
              </Button>
            )}
          </CardContent>
        </Card>

        <p className="text-xs text-neutral-400">
          Passenger payment details and admin notes are not visible here — only what&apos;s needed to run the trip safely: name, phone, seat, and pickup point.
        </p>
      </main>
    </>
  );
}
