"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2, Ticket, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import Link from "next/link";

function ConfirmContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!reference) {
      setStatus("error");
      setErrorMsg("No payment reference found.");
      return;
    }

    async function verify() {
      try {
        const res = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Verification failed");
        setStatus("success");
      } catch (err) {
        setStatus("error");
        setErrorMsg((err as Error).message);
      }
    }

    verify();
  }, [reference]);

  if (status === "verifying") {
    return (
      <div className="mx-auto max-w-md pt-20 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-600" />
        <h2 className="mt-5 text-xl font-bold text-neutral-900">Verifying your payment...</h2>
        <p className="mt-2 text-sm text-neutral-500">Please wait while we confirm your transaction.</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-md pt-20 text-center">
        <XCircle className="mx-auto h-14 w-14 text-danger-500" />
        <h2 className="mt-5 text-xl font-bold text-neutral-900">Payment verification failed</h2>
        <p className="mt-2 text-sm text-neutral-500">{errorMsg || "Something went wrong verifying your payment."}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" asChild><Link href="/bookings">My Bookings</Link></Button>
          <Button variant="gradient" asChild><Link href="/trips">Book Another Trip</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md pt-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50">
        <CheckCircle2 className="h-8 w-8 text-success-500" />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-neutral-900">Payment Successful!</h2>
      <p className="mt-2 text-sm text-neutral-500">Your booking is confirmed. You can now view your digital ticket.</p>

      <div className="mt-8 flex flex-col gap-3">
        <Button variant="gradient" size="lg" className="w-full" asChild>
          <Link href="/bookings"><Ticket className="h-4 w-4" /> View My Tickets</Link>
        </Button>
        <Button variant="outline" className="w-full" asChild>
          <Link href="/trips"><ArrowRight className="h-4 w-4" /> Book Another Trip</Link>
        </Button>
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense>
      <ConfirmContent />
    </Suspense>
  );
}
