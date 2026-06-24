"use client";

import { Banknote, Route as RouteIcon, Users, Ticket, XCircle, Download } from "lucide-react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";

const reports = [
  { title: "Revenue Report", desc: "Daily, weekly, and monthly revenue breakdown by route and payment channel.", icon: Banknote },
  { title: "Route Performance Report", desc: "Occupancy, cancellation rate, and revenue per route corridor.", icon: RouteIcon },
  { title: "Driver Performance Report", desc: "Trip completion rate, ratings, complaints, and risk tier distribution.", icon: Users },
  { title: "Booking Report", desc: "Booking volume, conversion, and average booking value over time.", icon: Ticket },
  { title: "Cancellation Report", desc: "Cancellation reasons, refund volume, and at-risk routes.", icon: XCircle },
];

export default function AdminReportsPage() {
  return (
    <>
      <AdminTopbar title="Analytics & Reporting" />
      <main className="flex-1 p-6 lg:p-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((r) => (
            <Card key={r.title}>
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10">
                  <r.icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-base">{r.title}</CardTitle>
                <CardDescription>{r.desc}</CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button size="sm" variant="outline"><Download className="h-3.5 w-3.5" /> CSV</Button>
                <Button size="sm" variant="outline"><Download className="h-3.5 w-3.5" /> PDF</Button>
                <Button size="sm" variant="outline"><Download className="h-3.5 w-3.5" /> Excel</Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-sm text-neutral-400">
          Report generation wires into the same Supabase queries used across the admin platform — exports run server-side via a queued job once trip/booking volume grows past what&apos;s practical for synchronous CSV building.
        </p>
      </main>
    </>
  );
}
