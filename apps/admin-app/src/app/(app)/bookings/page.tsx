"use client";

import { useState } from "react";
import { Search, Download } from "lucide-react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useAdminBookings, useAdminCancelBooking } from "@/hooks/admin/useAdminBookings";
import { formatDate, formatNaira } from "@campus-ride/utils";

export default function AdminBookingsPage() {
  const [search, setSearch] = useState("");
  const { data: bookings, isLoading } = useAdminBookings(search || undefined);
  const cancelBooking = useAdminCancelBooking();

  function exportManifest() {
    const rows = (bookings ?? []).map((b) => `${b.passenger_full_name},${b.passenger_phone},${b.trip?.pickup_point?.name ?? ""},${b.seat_number},${b.booking_reference}`);
    const csv = ["Passenger Name,Phone,Pickup Point,Seat,Booking Ref", ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "passenger-manifest.csv"; a.click();
  }

  return (
    <>
      <AdminTopbar title="Booking Management" />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="flex items-center justify-between gap-3">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input className="pl-9" placeholder="Search booking reference..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button variant="outline" onClick={exportManifest}><Download className="h-4 w-4" /> Export Manifest (CSV)</Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Seat</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(bookings ?? []).map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono font-medium text-neutral-900 dark:text-white">{b.booking_reference}</TableCell>
                      <TableCell>{b.passenger_full_name}</TableCell>
                      <TableCell>{b.trip?.route?.origin_campus} → {b.trip?.route?.destination_city}</TableCell>
                      <TableCell>{b.seat_number}</TableCell>
                      <TableCell><StatusBadge status={b.status} /></TableCell>
                      <TableCell><StatusBadge status={b.payment_status} /></TableCell>
                      <TableCell>
                        {(b.status === "pending" || b.status === "confirmed") && (
                          <Button size="sm" variant="ghost" className="text-danger-600" onClick={() => cancelBooking.mutate({ bookingId: b.id, reason: "Cancelled by admin" })}>
                            Cancel
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!bookings || bookings.length === 0) && (
                    <TableRow><TableCell colSpan={7} className="py-10 text-center text-neutral-400">No bookings found.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
