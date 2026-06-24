import { Check } from "lucide-react";
import { cn } from "@campus-ride/utils";
import type { TripStatus } from "@campus-ride/types";

const steps: { key: TripStatus; label: string }[] = [
  { key: "scheduled", label: "Scheduled" },
  { key: "boarding", label: "Boarding" },
  { key: "in_progress", label: "In Transit" },
  { key: "completed", label: "Completed" },
];

export function TripStatusTracker({ status }: { status: TripStatus }) {
  const currentIndex = steps.findIndex((s) => s.key === status);

  return (
    <div className="flex items-center">
      {steps.map((step, i) => {
        const done = i < currentIndex || status === "completed";
        const active = i === currentIndex && status !== "completed";
        return (
          <div key={step.key} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold",
                done ? "bg-brand-600 text-white" : active ? "bg-brand-gradient text-white shadow-glow" : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800",
              )}>
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span className={cn("text-[11px] font-medium", active || done ? "text-neutral-900 dark:text-white" : "text-neutral-400")}>{step.label}</span>
            </div>
            {i < steps.length - 1 && <div className={cn("mx-1.5 h-0.5 flex-1 rounded-full", done ? "bg-brand-500" : "bg-neutral-100 dark:bg-neutral-800")} />}
          </div>
        );
      })}
    </div>
  );
}
