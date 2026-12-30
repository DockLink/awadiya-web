import "server-only";
import { site } from "@/data/site";
import { sendEmail } from "@/lib/mail";
import { bookingTotal, describeBooking, formatMoney, type Bookable, type BookingValues } from "@/lib/booking";
import type { EllaSettings } from "@/lib/cms/ella-types";

/**
 * Email to a guest whose class the team booked in the CMS (Dashboard → Ella classes → New booking):
 * the place is reserved and they pay at the shala on the day.
 * Needs RESEND_API_KEY and CONTACT_FROM_EMAIL (Resend's test sender only reaches the account owner).
 * Returns false when it could not be sent; the booking stays saved either way.
 */
export async function sendReservedEmail(p: { item: Bookable; values: BookingValues; reference: string; settings: EllaSettings }) {
  const { item, values, reference, settings } = p;
  const to = values.email?.trim();
  if (!to) return false;
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM_EMAIL) {
    console.error(`[admin] ${reference} saved, but RESEND_API_KEY or CONTACT_FROM_EMAIL is not set: no email sent.`);
    return false;
  }
  const guests = Number(values.guests) || 1;
  const total = formatMoney(bookingTotal(item, guests), item.currency);
  const where = [settings.addressLine, settings.plusCode && `(${settings.plusCode})`].filter(Boolean).join(" ");
  const what = describeBooking(item, values);
  try {
    await sendEmail({
      from: process.env.CONTACT_FROM_EMAIL,
      to: [to],
      reply_to: process.env.CONTACT_TO_EMAIL || site.email,
      subject: `Your place is reserved: ${what} (${reference})`,
      text: [
        `Hi ${(values.name ?? "").split(" ")[0]},`,
        "",
        "Your place is reserved. Here are the details:",
        "",
        `Class: ${what}`,
        `Guests: ${guests}`,
        `To pay: ${total} (${formatMoney(item.price, item.currency)} ${item.unit}), at the shala on the day of the class.`,
        settings.paymentMethods.length ? `We accept: ${settings.paymentMethods.join(", ")}` : null,
        "Payment status: pending",
        "",
        where ? `Where: ${where}` : null,
        settings.directionsUrl ? `Directions: ${settings.directionsUrl}` : null,
        `Reference: ${reference}`,
        "",
        `Plans changed, or any questions? WhatsApp us: ${site.phoneDisplay} (https://wa.me/${site.whatsapp}).`,
        "",
        "With warmth,",
        "Avadiya · 1 World Yoga Ella",
      ]
        .filter((l): l is string => l !== null)
        .join("\n"),
    });
    return true;
  } catch (err) {
    console.error(`[admin] ${reference} saved, but the guest email failed`, err);
    return false;
  }
}
