"use server";

import { headers } from "next/headers";
import { site } from "@/data/site";
import { rateLimited, sendEmail } from "@/lib/mail";
import { getInquiryOptions } from "@/lib/inquiry-options";
import { INQUIRY_FIELDS, inquirySummary, validateInquiry, type InquiryState, type InquiryValues } from "@/lib/inquiry";

export async function sendInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  const values: InquiryValues = {};
  for (const f of INQUIRY_FIELDS) {
    const v = formData.get(f);
    if (typeof v === "string") values[f] = v.trim();
  }

  // Spam: a hidden field people never see, and a minimum time on the page. Bots get a fake success.
  const honeypot = formData.get("website");
  const startedAt = Number(formData.get("started_at"));
  if ((typeof honeypot === "string" && honeypot !== "") || (startedAt > 0 && Date.now() - startedAt < 3000)) {
    return { status: "sent", name: values.name ?? "" };
  }

  const interests = (await getInquiryOptions()).map((o) => o.value);
  const errors = validateInquiry(values, interests);
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(`inquiry:${ip}`)) {
    return { status: "failed", values, reason: "You’ve sent several messages in a short time. Please try again later, or reach us directly below." };
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("[inquiry] RESEND_API_KEY is not set; inquiry not sent.");
    return { status: "failed", values, reason: "Our form is having trouble right now. Your message is safe below: send it on WhatsApp or by email instead." };
  }

  const to = process.env.CONTACT_TO_EMAIL || site.email;
  // Resend's test sender works without a domain, but can only deliver to the account owner.
  const from = process.env.CONTACT_FROM_EMAIL || "Avadiya website <onboarding@resend.dev>";
  const summary = inquirySummary(values);

  try {
    await sendEmail({
      from,
      to: [to],
      ...(values.email ? { reply_to: values.email } : {}),
      subject: `New inquiry: ${values.interest} – ${values.name}`,
      text: `${summary}\n\n—\nSent from the contact form on ${site.url}/contact`,
    });
  } catch (err) {
    console.error("[inquiry] send failed", err);
    return { status: "failed", values, reason: "We couldn’t send your message just now. Nothing is lost: send it on WhatsApp or by email instead." };
  }

  // Confirmation to the guest needs a verified sending domain (CONTACT_FROM_EMAIL). Failure here is not fatal.
  if (process.env.CONTACT_FROM_EMAIL && values.email) {
    try {
      await sendEmail({
        from,
        to: [values.email],
        reply_to: to,
        subject: "We got your message – Avadiya",
        text: [
          `Hi ${values.name},`,
          "",
          `Thank you for getting in touch. ${site.replyTime}`,
          `If it's urgent, message us on WhatsApp: ${site.phoneDisplay} (https://wa.me/${site.whatsapp}).`,
          "",
          "Your message:",
          "",
          summary,
          "",
          "With warmth,",
          "Avadiya · 1 World Yoga Ella",
        ].join("\n"),
      });
    } catch (err) {
      console.error("[inquiry] confirmation failed", err);
    }
  }

  return { status: "sent", name: values.name ?? "" };
}
