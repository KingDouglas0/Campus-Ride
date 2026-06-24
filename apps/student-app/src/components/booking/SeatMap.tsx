"use client";
import { cn } from "@campus-ride/utils";

export function SeatMap({
  totalSeats,
  bookedSeats,
  selectedSeat,
  onSelect,
}: {
  totalSeats: number;
  bookedSeats: string[];
  selectedSeat: string | null;
  onSelect: (seat: string) => void;
}) {
  const seats = Array.from({ length: totalSeats }, (_, i) => `${Math.floor(i / 4) + 1}${["A", "B", "C", "D"][i % 4]}`);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-5 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-neutral-100" /> Available</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-brand-600" /> Selected</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-neutral-300" /> Booked</span>
      </div>
      <div className="grid grid-cols-4 gap-3 rounded-2xl border border-neutral-100 bg-neutral-50/50 p-6 sm:max-w-sm">
        {seats.map((seat) => {
          const booked = bookedSeats.includes(seat);
          const selected = selectedSeat === seat;
          return (
            <button
              key={seat}
              type="button"
              disabled={booked}
              onClick={() => onSelect(seat)}
              className={cn(
                "flex h-12 items-center justify-center rounded-lg text-sm font-semibold transition-all",
                booked
                  ? "cursor-not-allowed bg-neutral-200 text-neutral-400"
                  : selected
                  ? "bg-brand-600 text-white shadow-glow"
                  : "bg-white text-neutral-700 shadow-soft hover:bg-brand-50 hover:text-brand-700",
              )}
            >
              {seat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
