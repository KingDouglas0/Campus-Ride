import { ShieldCheck, Clock } from "lucide-react";
import { cn } from "@campus-ride/utils";

export function VerificationPill({ isVerified }: { isVerified: boolean }) {
  return (
    <span className={cn(
      "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
      isVerified ? "bg-success-50 text-success-600" : "bg-warning-50 text-warning-600",
    )}>
      {isVerified ? <ShieldCheck className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
      {isVerified ? "Verified" : "Pending Review"}
    </span>
  );
}
