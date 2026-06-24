"use client";

import { useParams, useRouter } from "next/navigation";
import { MapPin, Calendar, Clock, Users, Bus, ShieldCheck, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useTrip } from "@/hooks/useTrips";
import { useBookingStore } from "@/store/useBookingStore";
import { formatDate, formatNaira, formatTime } from "@campus-ride/utils";

export default function TripDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: trip, isLoading } = useTrip(id);
  const setTrip = useBookingStore((s) => s.setTrip);
  const reset = useBookingStore((s) => s.reset);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!trip) {
    return <Card><CardContent className="p-12 text-center text-neutral-500">Trip not found.</CardContent></Card>;
  }

  const serviceFee = Math.round(trip.price * 0.03);
  const total = trip.price + serviceFee;

  function handleBookNow() {
    if (!trip) return;
    reset();
    setTrip(trip.id);
    router.push(`/booking/${trip.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-2 text-2xl font-bold text-neutral-900">
        {trip.route?.origin_campus} <ArrowRight className="h-5 w-5 text-neutral-300" /> {trip.route?.destination_city}
      </div>

      <Card>
        <CardContent className="grid gap-6 p-7 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs text-neutral-500">Departure Date</p>
              <p className="font-medium text-neutral-900">{formatDate(trip.departure_date)}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs text-neutral-500">Departure Time</p>
              <p className="font-medium text-neutral-900">{formatTime(trip.departure_time)}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs text-neutral-500">Pickup Point</p>
              <p className="font-medium text-neutral-900">{trip.pickup_point?.name}</p>
              <p className="text-xs text-neutral-500">{trip.pickup_point?.address}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs text-neutral-500">Drop-off Point</p>
              <p className="font-medium text-neutral-900">{trip.dropoff_point?.name}</p>
              <p className="text-xs text-neutral-500">{trip.dropoff_point?.address}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Bus className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs text-neutral-500">Vehicle Type</p>
              <p className="font-medium capitalize text-neutral-900">{trip.vehicle_type.replace("_", " ")}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs text-neutral-500">Available Seats</p>
              <p className="font-medium text-neutral-900">{trip.available_seats} of {trip.total_seats}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-brand-100 bg-brand-50/40">
        <CardContent className="flex items-center gap-3 p-5 text-sm text-brand-700">
          <ShieldCheck className="h-5 w-5 shrink-0" />
          Driver details remain hidden until your booking is confirmed and paid for, for everyone&apos;s safety.
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-7">
          <h3 className="font-semibold text-neutral-900">Pricing Breakdown</h3>
          <div className="flex justify-between text-sm text-neutral-600"><span>Base fare</span><span>{formatNaira(trip.price)}</span></div>
          <div className="flex justify-between text-sm text-neutral-600"><span>Service fee</span><span>{formatNaira(serviceFee)}</span></div>
          <div className="flex justify-between border-t border-neutral-100 pt-3 text-base font-semibold text-neutral-900">
            <span>Total</span><span>{formatNaira(total)}</span>
          </div>
        </CardContent>
      </Card>

      <Button variant="gradient" size="lg" className="w-full" onClick={handleBookNow} disabled={trip.available_seats === 0}>
        {trip.available_seats === 0 ? "Fully Booked" : "Continue to Booking"}
      </Button>
    </div>
  );
}
