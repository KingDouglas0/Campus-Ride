import { Check } from "lucide-react";
import { cn } from "@campus-ride/utils";

const steps = ["Personal Info", "Identity", "Vehicle", "Review"];

export function OnboardingStepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="mb-8 flex items-center">
      {steps.map((label, i) => {
        const step = i + 1;
        const done = step < currentStep;
        const active = step === currentStep;
        return (
          <div key={label} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold",
                done ? "bg-brand-600 text-white" : active ? "bg-brand-gradient text-white shadow-glow" : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800",
              )}>
                {done ? <Check className="h-3.5 w-3.5" /> : step}
              </div>
              <span className={cn("hidden text-[11px] font-medium sm:block", active ? "text-brand-700 dark:text-brand-400" : "text-neutral-400")}>{label}</span>
            </div>
            {step < steps.length && <div className={cn("mx-2 h-0.5 flex-1 rounded-full", done ? "bg-brand-500" : "bg-neutral-100 dark:bg-neutral-800")} />}
          </div>
        );
      })}
    </div>
  );
}
