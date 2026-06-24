"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Calendar, Ticket as TicketIcon, XCircle, Download } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@campus-ride/ui";
import { Card, CardContent } from "@campus-ride/ui";
import { Badge } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useMyBookings, useCancelBooking } from "@/hooks/useBookings";
import { useAuthStore } from "@/store/useAuthStore";
import { formatDate, formatNaira, formatTime } from "@campus-ride/utils";
import type { Booking } from "@campus-ride/types";

function BookingRow({ booking }: { booking: Booking }) {
  const cancelBooking = useCancelBooking();
  const canCancel = booking.status === "pending" || booking.status === "confirmed";

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 font-semibold text-neutral-900">
            <MapPin className="h-4 w-4 text-brand-500" />
            {booking.trip?.route?.origin_campus} → {booking.trip?.route?.destination_city}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
            <span>Ref: {booking.booking_reference}</span>
            <span>Seat {booking.seat_number}</span>
            {booking.trip && (
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(booking.trip.departure_date)} · {formatTime(booking.trip.departure_time)}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={booking.status === "confirmed" ? "success" : booking.status === "cancelled" ? "danger" : "neutral"}>{booking.status}</Badge>
          <Badge variant={booking.payment_status === "paid" ? "success" : "warning"}>{booking.payment_status}</Badge>
          <span className="font-semibold text-neutral-900">{formatNaira(booking.amount_paid)}</span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link href={`/tickets/${booking.id}`}><TicketIcon className="h-3.5 w-3.5" /> Ticket</Link>
          </Button>
          <Button size="sm" variant="ghost"><Download className="h-3.5 w-3.5" /> Receipt</Button>
          {canCancel && (
            <Button
              size="sm"
              variant="ghost"
              className="text-danger-600 hover:bg-danger-50"
              isLoading={cancelBooking.isPending}
              onClick={() => cancelBooking.mutate({ bookingId: booking.id, reason: "Cancelled by student" })}
            >
              <XCircle className="h-3.5 w-3.5" /> Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function MyBookingsPage() {
  const { user } = useAuthStore();
  const { data: bookings, isLoading } = useMyBookings(user?.id);

  const today = new Date().toISOString().split("T")[0];
  const upcoming = bookings?.filter((b) => (b.status === "confirmed" || b.status === "pending") && (b.trip?.departure_date ?? "") >= today) ?? [];
  const completed = bookings?.filter((b) => b.status === "completed") ?? [];
  const cancelled = bookings?.filter((b) => b.status === "cancelled") ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">My Bookings</h1>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled ({cancelled.length})</TabsTrigger>
        </TabsList>

        {isLoading ? (
          <div className="mt-6 space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}</div>
        ) : (
          <>
            <TabsContent value="upcoming" className="space-y-4">
              {upcoming.length ? upcoming.map((b) => <BookingRow key={b.id} booking={b} />) : <EmptyState text="No upcoming trips." />}
            </TabsContent>
            <TabsContent value="completed" className="space-y-4">
              {completed.length ? completed.map((b) => <BookingRow key={b.id} booking={b} />) : <EmptyState text="No completed trips yet." />}
            </TabsContent>
            <TabsContent value="cancelled" className="space-y-4">
              {cancelled.length ? cancelled.map((b) => <BookingRow key={b.id} booking={b} />) : <EmptyState text="No cancelled trips." />}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <Card><CardContent className="p-12 text-center text-sm text-neutral-500">{text}</CardContent></Card>;
}
