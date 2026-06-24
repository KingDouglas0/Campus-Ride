import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@campus-ride/api/supabase/server";
import { verifyPaystackTransaction } from "@campus-ride/api/paystack";
import { generateTicketNumber } from "@campus-ride/utils";
import { logger, createChildLogger, logRequest } from "@campus-ride/utils/logging";

export async function POST(request: Request) {
  const childLogger = createChildLogger({ path: "/api/payments/verify" });

  return logRequest(request, async () => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      childLogger.warn("Unauthorized payment verification attempt");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reference } = await request.json();
    childLogger.info("Verifying payment", { reference });

    try {
      const verification = await verifyPaystackTransaction(reference);

      if (verification.data.status !== "success") {
        childLogger.warn("Payment not successful", { reference, status: verification.data.status });
        return NextResponse.json({ error: "Payment not successful" }, { status: 400 });
      }

      const service = createServiceClient();

      const { data: booking } = await service
        .from("bookings")
        .select("*")
        .eq("booking_reference", reference)
        .single();

      if (!booking) {
        childLogger.error("Booking not found for reference", { reference });
        return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      }

      // Idempotency check
      if (booking.status === "confirmed" && booking.payment_status === "paid") {
        childLogger.info("Booking already confirmed, skipping", { bookingId: booking.id });
        return NextResponse.json({ success: true, bookingId: booking.id, alreadyConfirmed: true });
      }

      await service.from("bookings").update({ status: "confirmed", payment_status: "paid" }).eq("id", booking.id);

      await service.from("payments").insert({
        booking_id: booking.id,
        student_id: booking.student_id,
        paystack_reference: reference,
        amount: verification.data.amount / 100,
        status: "paid",
        channel: verification.data.channel,
        paid_at: verification.data.paid_at,
        raw_response: verification.data,
      });

      await service.from("tickets").insert({
        booking_id: booking.id,
        ticket_number: generateTicketNumber(),
        qr_code_payload: JSON.stringify({ bookingId: booking.id, reference }),
      });

      await service.rpc("decrement_available_seats", { p_trip_id: booking.trip_id });

      await service.from("notifications").insert({
        user_id: booking.student_id,
        type: "booking_confirmed",
        title: "Booking Confirmed",
        message: `Your seat ${booking.seat_number} has been confirmed. Safe travels!`,
        related_booking_id: booking.id,
      });

      // Audit log
      await service.from("audit_logs").insert({
        actor_id: booking.student_id,
        actor_role: "student",
        action: "booking.payment_confirmed",
        entity_type: "booking",
        entity_id: booking.id,
        metadata: { reference, amount: verification.data.amount / 100, channel: verification.data.channel },
      });

      childLogger.info("Payment verified and booking confirmed", {
        bookingId: booking.id,
        reference,
        amount: verification.data.amount / 100,
      });

      return NextResponse.json({ success: true, bookingId: booking.id });
    } catch (err) {
      childLogger.error("Payment verification failed", { reference }, err as Error);
      return NextResponse.json({ error: (err as Error).message }, { status: 500 });
    }
  }, { userId: (await (await createClient()).auth.getUser()).data.user?.id });
}
