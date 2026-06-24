import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export function VerificationBanner() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-warning-100 bg-warning-50 p-4 text-sm text-warning-700 dark:border-warning-500/20 dark:bg-warning-500/10">
      <AlertTriangle className="h-5 w-5 shrink-0" />
      <div className="flex-1">
        <p className="font-semibold">Your account is pending verification</p>
        <p className="mt-0.5 text-warning-600">You won&apos;t be assigned trips until Admin approves your documents and vehicle details.</p>
      </div>
      <Link href="/documents" className="shrink-0 font-medium underline">Review</Link>
    </div>
  );
}
