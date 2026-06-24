"use client";

import { useSearchParams } from "next/navigation";
import { DriverTopbar } from "@/components/driver/DriverTopbar";
import { PassengerCard } from "@/components/driver/PassengerCard";
import { Card, CardContent } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useBoardingManifest, useMarkBoarding } from "@/hooks/driver/useDriverBoarding";
import { useDriverStore } from "@/store/useDriverStore";

export default function DriverBoardingPage() {
  const searchParams = useSearchParams();
  const tripId = searchParams.get("tripId") ?? undefined;
  const { driverUser } = useDriverStore();
  const { data: manifest, isLoading } = useBoardingManifest(tripId);
  const markBoarding = useMarkBoarding();

  const boardedCount = manifest?.filter((p) => p.boardingStatus === "boarded").length ?? 0;
  const total = manifest?.length ?? 0;

  if (!tripId) {
    return (
      <>
        <DriverTopbar title="Boarding" />
        <main className="p-6"><Card><CardContent className="p-10 text-center text-sm text-neutral-400">Open boarding from a specific trip&apos;s detail page.</CardContent></Card></main>
      </>
    );
  }

  return (
    <>
      <DriverTopbar title="Boarding Checklist" />
      <main className="flex-1 space-y-4 p-5 lg:p-8">
        <div className="flex items-center justify-between rounded-xl bg-brand-50 p-4 text-sm font-medium text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
          <span>Boarding Progress</span>
          <span>{boardedCount} / {total} boarded</span>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
          ) : manifest && manifest.length > 0 ? (
            manifest.map((p) => (
              <PassengerCard
                key={p.bookingId}
                passenger={p}
                isLoading={markBoarding.isPending}
                onMarkBoarded={() => driverUser && markBoarding.mutate({ tripId, bookingId: p.bookingId, status: "boarded", markedBy: driverUser.id })}
                onMarkAbsent={() => driverUser && markBoarding.mutate({ tripId, bookingId: p.bookingId, status: "absent", markedBy: driverUser.id })}
              />
            ))
          ) : (
            <Card><CardContent className="p-10 text-center text-sm text-neutral-400">No passengers booked on this trip yet.</CardContent></Card>
          )}
        </div>
      </main>
    </>
  );
}
