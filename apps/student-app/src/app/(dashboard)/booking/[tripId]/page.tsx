"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { BookingStepper } from "@/components/booking/BookingStepper";
import { SeatMap } from "@/components/booking/SeatMap";
import { useTrip, useTripBookedSeats } from "@/hooks/useTrips";
import { useCreateBooking } from "@/hooks/useBookings";
import { useBookingStore } from "@/store/useBookingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { passengerInfoSchema, type PassengerInfoInput } from "@campus-ride/utils/validations";
import { formatNaira } from "@campus-ride/utils";
import Link from "next/link";

export default function BookingFlowPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const { user } = useAuthStore();
  const { data: trip, isLoading } = useTrip(tripId);
  const { data: bookedSeats } = useTripBookedSeats(tripId);
  const { currentStep, draft, setSeat, setPassenger, nextStep, prevStep } = useBookingStore();
  const createBooking = useCreateBooking();
  const [bookingResult, setBookingResult] = useState<{ reference: string; ticketNumber: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PassengerInfoInput>({
    resolver: zodResolver(passengerInfoSchema),
    defaultValues: { fullName: user?.full_name ?? "", email: user?.email ?? "", phone: user?.phone ?? "" },
  });

  if (isLoading || !trip) {
    return <Skeleton className="h-96 w-full rounded-2xl" />;
  }

  const serviceFee = Math.round(trip.price * 0.03);
  const total = trip.price + serviceFee;

  async function handlePassengerSubmit(values: PassengerInfoInput) {
    setPassenger(values);
    nextStep();
  }

  async function handlePay() {
    if (!draft.seatNumber || !draft.passenger || !user || !trip) return;

    const booking = await createBooking.mutateAsync({
      tripId: trip.id,
      studentId: user.id,
      seatNumber: draft.seatNumber,
      amountPaid: total,
      passenger: draft.passenger,
    });

    const res = await fetch("/api/payments/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: booking.id }),
    });

    const paystackData = await res.json();
    if (!res.ok) throw new Error(paystackData.error ?? "Payment initialization failed");

    setBookingResult({ reference: booking.booking_reference, ticketNumber: "" });
    window.location.href = paystackData.authorization_url;
  }

  return (
    <div className="mx-auto max-w-2xl">
      {currentStep > 1 && currentStep < 5 && (
        <button onClick={prevStep} className="mb-6 flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
      )}

      <BookingStepper currentStep={currentStep} />

      {currentStep === 1 && (
        <Card>
          <CardContent className="space-y-4 p-7">
            <h2 className="text-lg font-semibold text-neutral-900">Confirm Your Trip</h2>
            <div className="rounded-xl bg-neutral-50 p-5">
              <p className="font-semibold text-neutral-900">{trip.route?.origin_campus} → {trip.route?.destination_city}</p>
              <p className="mt-1 text-sm text-neutral-500">{trip.pickup_point?.name} · {formatNaira(trip.price)} per seat</p>
            </div>
            <Button variant="gradient" className="w-full" onClick={nextStep}>Choose Your Seat</Button>
          </CardContent>
        </Card>
      )}

      {currentStep === 2 && (
        <Card>
          <CardContent className="space-y-5 p-7">
            <h2 className="text-lg font-semibold text-neutral-900">Select a Seat</h2>
            <SeatMap
              totalSeats={trip.total_seats}
              bookedSeats={bookedSeats ?? []}
              selectedSeat={draft.seatNumber}
              onSelect={setSeat}
            />
            <Button variant="gradient" className="w-full" disabled={!draft.seatNumber} onClick={nextStep}>
              Continue {draft.seatNumber && `· Seat ${draft.seatNumber}`}
            </Button>
          </CardContent>
        </Card>
      )}

      {currentStep === 3 && (
        <Card>
          <CardContent className="p-7">
            <h2 className="mb-5 text-lg font-semibold text-neutral-900">Passenger Information</h2>
            <form onSubmit={handleSubmit(handlePassengerSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input error={!!errors.fullName} {...register("fullName")} />
                {errors.fullName && <p className="text-xs text-danger-500">{errors.fullName.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Phone</Label>
                  <Input error={!!errors.phone} {...register("phone")} />
                  {errors.phone && <p className="text-xs text-danger-500">{errors.phone.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input error={!!errors.email} {...register("email")} />
                  {errors.email && <p className="text-xs text-danger-500">{errors.email.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-neutral-100 pt-4">
                <div className="space-y-1.5">
                  <Label>Next of Kin Name</Label>
                  <Input error={!!errors.nextOfKinName} {...register("nextOfKinName")} />
                  {errors.nextOfKinName && <p className="text-xs text-danger-500">{errors.nextOfKinName.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Next of Kin Phone</Label>
                  <Input error={!!errors.nextOfKinPhone} {...register("nextOfKinPhone")} />
                  {errors.nextOfKinPhone && <p className="text-xs text-danger-500">{errors.nextOfKinPhone.message}</p>}
                </div>
              </div>
              <Button type="submit" variant="gradient" className="w-full">Continue to Payment</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {currentStep === 4 && (
        <Card>
          <CardContent className="space-y-5 p-7">
            <h2 className="text-lg font-semibold text-neutral-900">Payment</h2>
            <div className="space-y-2 rounded-xl bg-neutral-50 p-5 text-sm">
              <div className="flex justify-between text-neutral-600"><span>Seat {draft.seatNumber}</span><span>{formatNaira(trip.price)}</span></div>
              <div className="flex justify-between text-neutral-600"><span>Service fee</span><span>{formatNaira(serviceFee)}</span></div>
              <div className="flex justify-between border-t border-neutral-200 pt-2 font-semibold text-neutral-900"><span>Total</span><span>{formatNaira(total)}</span></div>
            </div>
            <Button variant="gradient" className="w-full" isLoading={createBooking.isPending} onClick={handlePay}>
              Pay {formatNaira(total)} with Paystack
            </Button>
            <p className="text-center text-xs text-neutral-400">Secured by Paystack · Card, Bank Transfer & USSD supported</p>
          </CardContent>
        </Card>
      )}

      {currentStep === 5 && bookingResult && (
        <Card>
          <CardContent className="flex flex-col items-center p-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-warning-50">
              <ExternalLink className="h-8 w-8 text-warning-500" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-neutral-900">Redirecting to Paystack</h2>
            <p className="mt-1 text-sm text-neutral-500">You&apos;ll be redirected to Paystack to complete your payment securely.</p>

            <div className="mt-6 w-full space-y-2 rounded-xl bg-neutral-50 p-5 text-left text-sm">
              <div className="flex justify-between"><span className="text-neutral-500">Booking Reference</span><span className="font-mono font-semibold">{bookingResult.reference}</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Seat</span><span className="font-semibold">{draft.seatNumber}</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Total</span><span className="font-semibold">{formatNaira(total)}</span></div>
            </div>

            <p className="mt-4 text-xs text-neutral-400">After payment, you&apos;ll be redirected back to view your ticket.</p>

            <div className="mt-6 flex w-full gap-3">
              <Button variant="outline" className="flex-1" asChild>
                <Link href="/bookings">Cancel</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
