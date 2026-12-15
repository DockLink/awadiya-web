"use server";

import { headers } from "next/headers";
import { site } from "@/data/site";
import { getAllBookables } from "@/lib/booking-catalog";
import { rateLimited, sendEmail } from "@/lib/mail";
import { todayInSriLanka } from "@/lib/format";
import {
  BOOKING_FIELDS,
  bookingSummary,
  describeBooking,
  validateDetails,
  validateSelection,
  type BookingState,
  type BookingValues,
} from "@/lib/booking";

/** Short reference the guest can quote, e.g. "AV-7K3Q9". */
function makeReference() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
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
  const errors = { ...validateSelection(values, item, todayInSriLanka(new Date())), ...validateDetails(values) };
  if (!item || Object.keys(errors).length) return { status: "invalid", errors, values };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(`booking:${ip}`)) {
    return { status: "failed", values, reason: "You’ve sent several requests in a short time. Please send this one on WhatsApp instead." };
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("[booking] RESEND_API_KEY is not set; booking request not sent.");
    return { status: "failed", values, reason: "Our booking form can’t send right now. Your details are safe: send the same request on WhatsApp in one tap." };
  }

  const reference = makeReference();
  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const from = process.env.CONTACT_FROM_EMAIL || "Avadiya website <onboarding@resend.dev>";
  const summary = bookingSummary(item, values);

  try {
    await sendEmail({
      from,
      to: [to],
      ...(values.email ? { reply_to: values.email } : {}),
      subject: `Booking request ${reference}: ${describeBooking(item, values)} – ${values.name} (${values.guests})`,
      text: `${summary}\n\nReference: ${reference}\n\n—\nSent from the booking page on ${site.url}/book`,
    });
  } catch (err) {
    console.error("[booking] send failed", err);
    return { status: "failed", values, reason: "We couldn’t send your request just now. Nothing is lost: send it on WhatsApp in one tap." };
  }

  // Confirmation to the guest needs a verified sending domain (CONTACT_FROM_EMAIL). Failure here is not fatal.
  if (process.env.CONTACT_FROM_EMAIL && values.email) {
    try {
      await sendEmail({
        from,
        to: [values.email],
        reply_to: to,
        subject: `We have your booking request (${reference}) – Avadiya`,
        text: [
          `Hi ${values.name},`,
          "",
          "Thank you! We have your booking request. Nothing has been paid yet:",
          "we'll check your place and confirm with you, with how to pay.",
          site.replyTime,
          "",
          summary,
          "",
          `Reference: ${reference}`,
          `Questions? WhatsApp us: ${site.phoneDisplay} (https://wa.me/${site.whatsapp}).`,
          "",
          "With warmth,",
          "Avadiya · 1 World Yoga Ella",
        ].join("\n"),
      });
    } catch (err) {
      console.error("[booking] confirmation failed", err);
    }
  }

  return { status: "sent", name: values.name ?? "", reference };
}
