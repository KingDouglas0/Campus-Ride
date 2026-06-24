import { NextResponse } from "next/server";
import { createClient } from "@campus-ride/api/supabase/server";
import { initializePaystackTransaction, nairaToKobo } from "@campus-ride/api/paystack";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { bookingId } = await request.json();

  const { data: booking, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .eq("student_id", user.id)
    .single();

  if (error || !booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  // Prevent re-initialization for already paid bookings
  if (booking.payment_status === "paid" || booking.status === "confirmed") {
    return NextResponse.json({ error: "Booking already paid" }, { status: 400 });
  }

  try {
    const result = await initializePaystackTransaction({
      email: booking.passenger_email,
      amountKobo: nairaToKobo(booking.amount_paid),
      reference: booking.booking_reference,
      metadata: { bookingId: booking.id, tripId: booking.trip_id },
    });

    return NextResponse.json(result.data);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
