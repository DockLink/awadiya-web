"use server";

import { headers } from "next/headers";
import { getAllBookables } from "@/lib/booking-catalog";
import { rateLimited } from "@/lib/mail";
import { nowInSriLanka } from "@/lib/class-time";
import { onepayConfigured } from "@/lib/payments/onepay";
import { startPayment } from "@/lib/payments/online-payments";
import { recordBooking } from "@/lib/bookings";
import { verifyTurnstile } from "@/lib/turnstile";
import {
  BOOKING_FIELDS,
  bookingSummary,
  bookingTotal,
  canPayOnline,
  describeBooking,
  validateDetails,
  validateSelection,
  type BookingState,
  type BookingValues,
} from "@/lib/booking";

/** Short reference the guest can quote, e.g. "AV-7K3Q9". Online payments use 8 characters: OnePay wants at least 10 in all. */
function makeReference(length = 5) {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return `AV-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

export async function sendBooking(_prev: BookingState, formData: FormData): Promise<BookingState> {
  const values: BookingValues = {};
  for (const f of BOOKING_FIELDS) {
    const v = formData.get(f);
    if (typeof v === "string") values[f] = v.trim();
  }

  // Spam: a hidden field people never see, and a minimum time on the page. Bots get a fake success.
  const honeypot = formData.get("website");
  const startedAt = Number(formData.get("started_at"));
  if ((typeof honeypot === "string" && honeypot !== "") || (startedAt > 0 && Date.now() - startedAt < 3000)) {
    return { status: "sent", name: values.name ?? "", reference: makeReference() };
  }

  // Never trust the price or availability from the browser: look the item up again.
  const item = (await getAllBookables()).find((b) => b.id === values.item);
  const errors = { ...validateSelection(values, item, nowInSriLanka()), ...validateDetails(values) };
  if (!item || Object.keys(errors).length) return { status: "invalid", errors, values };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(`booking:${ip}`)) {
    return { status: "failed", values, reason: "You’ve sent several requests in a short time. Please send this one on WhatsApp instead." };
  }

  // Bot check (Cloudflare Turnstile). Checked last, as each token works only once.
  const human = await verifyTurnstile(formData.get("cf-turnstile-response"), ip, "booking");
  if (human === "failed") {
    return { status: "failed", values, reason: "We couldn’t check that you’re not a robot. Please tick the box again and resend, or send it on WhatsApp." };
  }
  if (human === "unavailable") {
    return { status: "failed", values, reason: "Our booking form can’t send right now. Your details are safe: send the same request on WhatsApp in one tap." };
  }

  // Ella classes and retreats are booked by card only (OnePay). The amount comes from the CMS, never the browser.
  // When card payment isn't available, the guest books on WhatsApp instead.
  if (values.pay !== "online" || !canPayOnline(item) || !onepayConfigured()) {
    return { status: "failed", values, reason: "Card payment isn’t available for this booking right now. Send it on WhatsApp and we’ll confirm your place." };
  }

  const guests = Number(values.guests);
  const reference = makeReference(8);
  try {
    const url = await startPayment({
      reference,
      itemId: item.id,
      description: describeBooking(item, values),
      // Stored with the payment; the paid emails use it once OnePay confirms the payment.
      summary: bookingSummary(item, values, { paid: true }),
      guests,
      total: bookingTotal(item, guests),
      currency: item.currency,
      returnPath: "/book/return",
      name: values.name ?? "",
      phone: values.phone ?? "",
      email: values.email ?? "",
    });
    await recordBooking({ item, values, reference, payment: "online", status: "awaiting_payment" });
    return { status: "pay", url, reference };
  } catch (err) {
    console.error("[booking] online payment could not start", err);
    return {
      status: "failed",
      values,
      reason: "We couldn’t start the card payment just now. Nothing was charged. Try again in a minute, or send it on WhatsApp.",
    };
  }
}
