"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Calendar, Clock, Download, Share2 } from "lucide-react";
import { Card, CardContent } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { createClient } from "@campus-ride/api/supabase/client";
import { formatDate, formatTime } from "@campus-ride/utils";
import type { Booking } from "@campus-ride/types";

function useBookingDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["booking-detail", id],
    enabled: !!id,
    queryFn: async (): Promise<Booking> => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("bookings")
        .select(`*, trip:trips(*, route:routes(*), pickup_point:pickup_points!trips_pickup_point_id_fkey(*))`)
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as unknown as Booking;
    },
  });
}

export default function TicketPage() {
  const { id } = useParams<{ id: string }>();
  const { data: booking, isLoading } = useBookingDetail(id);

  if (isLoading) return <Skeleton className="mx-auto h-[480px] max-w-md rounded-3xl" />;
  if (!booking) return <Card><CardContent className="p-12 text-center text-neutral-500">Ticket not found.</CardContent></Card>;

  return (
    <div className="mx-auto max-w-md">
      <Card className="overflow-hidden">
        <div className="bg-brand-gradient p-7 text-white">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold tracking-wide">CAMPUS RIDE</span>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium">{booking.status.toUpperCase()}</span>
          </div>
          <p className="mt-6 text-2xl font-bold">{booking.trip?.route?.origin_campus} → {booking.trip?.route?.destination_city}</p>
          <p className="mt-1 text-sm text-brand-50">{booking.passenger_full_name}</p>
        </div>

        <CardContent className="space-y-5 p-7">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-neutral-500">Booking ID</p>
              <p className="font-mono font-semibold text-neutral-900">{booking.booking_reference}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Seat Number</p>
              <p className="font-semibold text-neutral-900">{booking.seat_number}</p>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-4 w-4 text-brand-500" />
              <div>
                <p className="text-xs text-neutral-500">Date</p>
                <p className="font-semibold text-neutral-900">{booking.trip && formatDate(booking.trip.departure_date)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 text-brand-500" />
              <div>
                <p className="text-xs text-neutral-500">Time</p>
                <p className="font-semibold text-neutral-900">{booking.trip && formatTime(booking.trip.departure_time)}</p>
              </div>
            </div>
            <div className="col-span-2 flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 text-brand-500" />
              <div>
                <p className="text-xs text-neutral-500">Pickup Point</p>
                <p className="font-semibold text-neutral-900">{booking.trip?.pickup_point?.name}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-dashed border-neutral-200 p-5">
            <div>
              <p className="text-xs text-neutral-500">Ticket Number</p>
              <p className="font-mono text-sm font-semibold text-neutral-900">TKT-{new Date(booking.created_at).getFullYear()}-{booking.id.slice(0, 6).toUpperCase()}</p>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-neutral-200 bg-[repeating-linear-gradient(45deg,#f1f5f9_0,#f1f5f9_4px,#fff_4px,#fff_8px)] text-[10px] text-neutral-400">
              QR CODE
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1"><Download className="h-4 w-4" /> Download</Button>
            <Button variant="gradient" className="flex-1"><Share2 className="h-4 w-4" /> Share Trip</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
