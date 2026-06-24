"use client";
import { Check } from "lucide-react";
import { cn } from "@campus-ride/utils";

const steps = ["Trip", "Seat", "Passenger", "Payment", "Confirmation"];

export function BookingStepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="mb-10 flex items-center justify-between">
      {steps.map((label, i) => {
        const step = i + 1;
        const done = step < currentStep;
        const active = step === currentStep;
        return (
          <div key={label} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                  done ? "bg-brand-600 text-white" : active ? "bg-brand-gradient text-white shadow-glow" : "bg-neutral-100 text-neutral-400",
                )}
              >
                {done ? <Check className="h-4 w-4" /> : step}
              </div>
              <span className={cn("hidden text-xs font-medium sm:block", active ? "text-brand-700" : "text-neutral-400")}>{label}</span>
            </div>
            {step < steps.length && <div className={cn("mx-2 h-0.5 flex-1 rounded-full", done ? "bg-brand-500" : "bg-neutral-100")} />}
          </div>
        );
      })}
    </div>
  );
}
