import type { NextRequest } from "next/server";
import { findPayment, logPaymentEvent, settlePayment } from "@/lib/payments/online-payments";

/**
 * OnePay's status callback. Set this URL on the app in the OnePay portal
 * (Developer Configurations → IPG Apps → the app → Update): https://<site>/api/payments/onepay/callback
 *
 * The v3 callback isn't signed, so its content is only a hint: we find the booking, then ask
 * OnePay's status API whether it's really paid (lib/payments/online-payments.ts).
 * Always answers 200 so OnePay doesn't keep retrying something we've already logged.
 */

const pick = (o: Record<string, unknown>, ...keys: string[]) => {
  for (const k of keys) {
    const v = o[k];
    if ((typeof v === "string" && v) || typeof v === "number") return String(v).slice(0, 200);
  }
  return undefined;
};

async function handle(payload: Record<string, unknown>) {
  await logPaymentEvent("callback", payload);
  const txnId = pick(payload, "transaction_id", "onepay_transaction_id", "ipg_transaction_id");
  const reference = pick(payload, "additional_data", "additionalData", "merchant_transaction_id", "reference");
  try {
    const payment = await findPayment({ txnId, reference });
    if (!payment) return Response.json({ received: true, matched: false });
    const result = await settlePayment(payment, txnId, "callback");
    return Response.json({ received: true, result });
  } catch (err) {
    console.error("[payments] callback failed", err);
    return Response.json({ received: true, error: "check failed" });
  }
}

export async function POST(request: NextRequest) {
  const text = await request.text();
  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(text);
  } catch {
    payload = Object.fromEntries(new URLSearchParams(text));
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) payload = { body: text.slice(0, 2000) };
  return handle(payload);
}

/** Some OnePay guides describe the callback as a GET with query parameters. */
export async function GET(request: NextRequest) {
  return handle(Object.fromEntries(request.nextUrl.searchParams));
}
