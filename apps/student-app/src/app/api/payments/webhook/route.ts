import { NextResponse } from "next/server";
import { createServiceClient } from "@campus-ride/api/supabase/server";
import { verifyPaystackTransaction } from "@campus-ride/api/paystack";
import { generateTicketNumber } from "@campus-ride/utils";
import { logger, createChildLogger } from "@campus-ride/utils/logging";

export async function POST(request: Request) {
  const childLogger = createChildLogger({ path: "/api/payments/webhook", source: "paystack-webhook" });

  try {
    // Verify Paystack webhook signature
    const signature = request.headers.get("x-paystack-signature");
    if (!signature) {
      childLogger.warn("Missing webhook signature");
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    const body = await request.text();
    const crypto = await import("crypto");
    const expectedSignature = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      childLogger.warn("Invalid webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);

    // Only handle successful charge events
    if (event.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const { reference, amount, channel, paid_at, metadata } = event.data;

    // Verify the transaction with Paystack to prevent spoofed webhooks
    const verification = await verifyPaystackTransaction(reference);
    if (verification.data.status !== "success") {
      childLogger.warn("Webhook payment verification failed", { reference });
      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    const service = createServiceClient();

    // Find the booking by reference
    const { data: booking } = await service
      .from("bookings")
      .select("*")
      .eq("booking_reference", reference)
      .single();

    if (!booking) {
      // Log but don't fail - might be a race condition
      childLogger.warn("Webhook received for unknown booking reference", { reference });
      return NextResponse.json({ received: true });
    }

    // Idempotency check - don't process if already confirmed
    if (booking.status === "confirmed" && booking.payment_status === "paid") {
      childLogger.info("Booking already confirmed via webhook", { bookingId: booking.id });
      return NextResponse.json({ received: true });
    }

    // Update booking status
    await service
      .from("bookings")
      .update({ status: "confirmed", payment_status: "paid" })
      .eq("id", booking.id);

    // Record payment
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

    // Create ticket
    await service.from("tickets").insert({
      booking_id: booking.id,
      ticket_number: generateTicketNumber(),
      qr_code_payload: JSON.stringify({ bookingId: booking.id, reference }),
    });

    // Decrement available seats
    await service.rpc("decrement_available_seats", { p_trip_id: booking.trip_id });

    // Create notification
    await service.from("notifications").insert({
      user_id: booking.student_id,
      type: "booking_confirmed",
      title: "Booking Confirmed",
      message: `Your seat ${booking.seat_number} has been confirmed. Safe travels!`,
      related_booking_id: booking.id,
    });

    // Create audit log
    await service.from("audit_logs").insert({
      actor_id: booking.student_id,
      actor_role: "student",
      action: "booking.payment_confirmed",
      entity_type: "booking",
      entity_id: booking.id,
      metadata: { reference, amount: verification.data.amount / 100, channel, source: "webhook" },
    });

    childLogger.info("Webhook processed successfully", {
      bookingId: booking.id,
      reference,
      amount: verification.data.amount / 100,
    });

    return NextResponse.json({ received: true });
  } catch (err) {
    childLogger.error("Paystack webhook error", {}, err as Error);
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}