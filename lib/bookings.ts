import "server-only";
import { adminClient } from "@/lib/supabase/admin";
import { bookingTotal, type Bookable, type BookingValues } from "@/lib/booking";
import type { BookingStatus } from "@/lib/booking-status";

/**
 * Saves each booking from /book to the `bookings` table, for the CMS dashboard (/admin/dashboard).
 * Written with the Supabase secret key: guests can't read or write the table themselves.
 * A failure here never stops the booking itself (the email has already gone to the team).
 */
export async function recordBooking(p: {
  item: Bookable;
  values: BookingValues;
  reference: string;
  payment: "later" | "online";
  status: Extract<BookingStatus, "new" | "awaiting_payment">;
}) {
  if (!process.env.SUPABASE_SECRET_KEY) {
    console.error(`[bookings] SUPABASE_SECRET_KEY is not set: ${p.reference} is not saved to the dashboard.`);
    return;
  }
  const { item, values } = p;
  const guests = Number(values.guests) || 1;
  const weekly = item.dates.mode === "weekly" ? item.dates : null;
  const fixed = item.dates.mode === "fixed" ? item.dates : null;
  const day = weekly ? (values.date ?? "") : (fixed?.start ?? "");
  try {
    const { error } = await adminClient()
      .from("bookings")
      .insert({
        reference: p.reference,
        kind: item.kind,
        item_id: item.id,
        title: item.title,
        start_date: day,
        end_date: fixed ? fixed.end : day,
        start_time: weekly?.time ?? null,
        duration_min: weekly?.durationMin ?? null,
        guests,
        unit_price: Math.round(item.price),
        total: Math.round(bookingTotal(item, guests)),
        currency: item.currency,
        name: values.name ?? "",
        phone: values.phone ?? "",
        email: values.email ?? "",
        experience: values.experience ?? "",
        message: values.message ?? "",
        payment: p.payment,
        status: p.status,
      });
    if (error) console.error(`[bookings] could not save ${p.reference}`, error.message);
  } catch (err) {
    console.error(`[bookings] could not save ${p.reference}`, err);
  }
}

/** OnePay confirmed the payment: the booking counts as paid (unless the team already cancelled it). */
export async function markBookingPaid(reference: string, paidAt: string) {
  try {
    const { error } = await adminClient()
      .from("bookings")
      .update({ status: "paid", paid_at: paidAt })
      .eq("reference", reference)
      .in("status", ["awaiting_payment", "new", "confirmed"]);
    if (error) console.error(`[bookings] could not mark ${reference} paid`, error.message);
  } catch (err) {
    console.error(`[bookings] could not mark ${reference} paid`, err);
  }
}
