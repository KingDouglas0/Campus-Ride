"use client";
import { Check, X, Phone, MapPin } from "lucide-react";
import { Button } from "@campus-ride/ui";
import { cn } from "@campus-ride/utils";
import type { ManifestPassenger } from "@campus-ride/types/driver";

export function PassengerCard({
  passenger, onMarkBoarded, onMarkAbsent, isLoading,
}: { passenger: ManifestPassenger; onMarkBoarded: () => void; onMarkAbsent: () => void; isLoading?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex-1">
        <p className="font-semibold text-neutral-900 dark:text-white">{passenger.passengerName}</p>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-neutral-500">
          <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {passenger.phone}</span>
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {passenger.pickupPoint}</span>
          <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono dark:bg-neutral-800">Seat {passenger.seatNumber}</span>
        </div>
      </div>

      {passenger.boardingStatus === "pending" ? (
        <div className="flex gap-2">
          <Button size="icon" variant="outline" className="border-danger-200 text-danger-600" isLoading={isLoading} onClick={onMarkAbsent}>
            <X className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="default" className="bg-success-600 hover:bg-success-500" isLoading={isLoading} onClick={onMarkBoarded}>
            <Check className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <span className={cn(
          "rounded-full px-3 py-1 text-xs font-semibold",
          passenger.boardingStatus === "boarded" ? "bg-success-50 text-success-600" : "bg-danger-50 text-danger-600",
        )}>
          {passenger.boardingStatus === "boarded" ? "Boarded" : "Absent"}
        </span>
      )}
    </div>
  );
}
