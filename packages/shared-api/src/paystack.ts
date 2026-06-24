// ============================================================================
// PAYSTACK INTEGRATION HELPERS
// ============================================================================

interface InitializeTransactionArgs {
  email: string;
  amountKobo: number;
  reference: string;
  metadata?: Record<string, unknown>;
}

const PAYSTACK_BASE_URL = "https://api.paystack.co";

export async function initializePaystackTransaction({
  email,
  amountKobo,
  reference,
  metadata,
}: InitializeTransactionArgs) {
  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount: amountKobo,
      reference,
      currency: "NGN",
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/booking/confirm`,
      metadata,
    }),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message ?? "Failed to initialize Paystack transaction");
  }

  return res.json() as Promise<{
    status: boolean;
    data: { authorization_url: string; access_code: string; reference: string };
  }>;
}

export async function verifyPaystackTransaction(reference: string) {
  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/verify/${reference}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message ?? "Failed to verify Paystack transaction");
  }

  return res.json() as Promise<{
    status: boolean;
    data: { status: string; amount: number; channel: string; paid_at: string; reference: string };
  }>;
}

export function nairaToKobo(naira: number) {
  return Math.round(naira * 100);
}
