"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { BOOKING_STATUSES, NEXT_STATUSES, type BookingStatus } from "@/lib/booking-status";
import { getClassBookables, getSpecialClassBookables } from "@/lib/booking-catalog";
import { validateDetails, validateSelection, type Bookable, type BookingField, type BookingValues } from "@/lib/booking";
import { bookingRow, makeReference } from "@/lib/bookings";
import { getEllaContent } from "@/lib/cms/ella";
import { nowInSriLanka } from "@/lib/class-time";
import { adminClient } from "@/lib/supabase/admin";
import { sendReservedEmail } from "@/lib/admin/booking-email";

/* Booking dashboard actions. requireAdmin() checks the login; Row Level Security ("admin only")
   checks it again in the database. */

export type BookingActionResult = { ok: true } | { ok: false; error: string };

const statusInput = z.object({ id: z.uuid(), status: z.enum(BOOKING_STATUSES) });

/** Confirm, mark paid (cash or bank), cancel or reopen one booking. */
export async function setBookingStatus(id: string, status: BookingStatus): Promise<BookingActionResult> {
  const parsed = statusInput.safeParse({ id, status });
  if (!parsed.success) return { ok: false, error: "Unknown booking or status." };
  const { db } = await requireAdmin();

  const { data: current, error: readError } = await db.from("bookings").select("status").eq("id", id).maybeSingle();
  if (readError) return { ok: false, error: "Couldn't load the booking. Please try again." };
  if (!current) return { ok: false, error: "This booking no longer exists. Reload the page." };
  const from = current.status as BookingStatus;
  if (!NEXT_STATUSES[from]?.includes(status)) return { ok: false, error: "That change isn't allowed. Reload the page." };

  const { data: saved, error } = await db
    .from("bookings")
    .update({ status, ...(status === "paid" ? { paid_at: new Date().toISOString() } : {}) })
    .eq("id", id)
    .eq("status", from) // someone else changed it meanwhile: don't overwrite
    .select("id");
  if (error) {
    console.error("[admin] booking status", error);
    return { ok: false, error: "Couldn't save. Please try again." };
  }
  if (!saved?.length) return { ok: false, error: "This booking was just changed. Reload the page." };
  refresh();
  return { ok: true };
}

const noteInput = z.object({ id: z.uuid(), note: z.string().trim().max(2000, "Please keep the note under 2,000 characters.") });

/** The team's own note on a booking (never shown to the guest). */
export async function saveBookingNote(id: string, note: string): Promise<BookingActionResult> {
  const parsed = noteInput.safeParse({ id, note });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Couldn't save the note." };
  const { db } = await requireAdmin();
  const { data: saved, error } = await db.from("bookings").update({ admin_note: parsed.data.note }).eq("id", id).select("id");
  if (error) {
    console.error("[admin] booking note", error);
    return { ok: false, error: "Couldn't save. Please try again." };
  }
  if (!saved?.length) return { ok: false, error: "This booking no longer exists. Reload the page." };
  refresh();
  return { ok: true };
}

/* ---------- New class booking, made by the team ---------- */

export type NewBookingField = Extract<BookingField, "item" | "date" | "guests" | "name" | "phone" | "email"> | "note";
export type NewBookingResult =
  | { ok: true; reference: string; name: string; emailed: boolean; email: string }
  | { ok: false; error?: string; errors?: Partial<Record<NewBookingField, string>> };

/** Most guests in one booking (the bookings table allows up to 50). Places left in the class still apply. */
const MAX_TEAM_GUESTS = 50;

/**
 * A guest asks for a class but will pay at the shala on the day: the team books it here.
 * Saved as a confirmed "pay later" booking, so it takes its places in the class straight away
 * (booked_places() counts it) and shows "Payment pending" until someone marks it paid.
 * The guest gets an email if an address is given and "send" is ticked.
 */
export async function createClassBooking(formData: FormData): Promise<NewBookingResult> {
  const { user } = await requireAdmin();
  const text = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v.trim() : "";
  };
  const values: BookingValues = { item: text("item"), date: text("date"), guests: text("guests"), name: text("name"), phone: text("phone"), email: text("email") };
  const note = text("note");
  const sendMail = formData.get("send_email") === "1";

  // Prices and places are read again here, never taken from the form.
  const classes = [...(await getClassBookables()), ...(await getSpecialClassBookables())];
  const found = classes.find((c) => c.id === values.item);
  // The team may book beyond the website's booking window and for bigger groups; the class's places still apply.
  const item: Bookable | undefined =
    found && found.dates.mode === "weekly"
      ? { ...found, maxGuests: MAX_TEAM_GUESTS, dates: { ...found.dates, daysAhead: Math.max(found.dates.daysAhead, 366) } }
      : found;
  const errors: Partial<Record<NewBookingField, string>> = {
    ...pick(validateSelection(values, item, nowInSriLanka())),
    ...pick(validateDetails(values)),
  };
  if (Number(values.guests) > MAX_TEAM_GUESTS) errors.guests = `At most ${MAX_TEAM_GUESTS} guests in one booking.`;
  if (sendMail && !values.email) errors.email = "Add the guest's email, or untick “Email the guest”.";
  if (note.length > 1800) errors.note = "Please keep the note under 1,800 characters.";
  if (!item || Object.keys(errors).length) return { ok: false, errors };

  const reference = makeReference();
  const adminNote = [`Booked in the CMS by ${user.email ?? "the team"}. Pays at the class.`, note].filter(Boolean).join("\n");
  try {
    const { error } = await adminClient()
      .from("bookings")
      .insert(bookingRow({ item, values, reference, payment: "later", status: "confirmed", adminNote }));
    if (error) throw error;
  } catch (err) {
    console.error("[admin] new class booking", err);
    return { ok: false, error: "Couldn't save the booking. Nothing was booked. Please try again." };
  }

  const emailed = sendMail ? await sendReservedEmail({ item, values, reference, settings: (await getEllaContent()).settings }) : false;
  refresh();
  return { ok: true, reference, name: values.name ?? "", emailed, email: sendMail ? (values.email ?? "") : "" };
}

/** Only the errors the new-booking form shows (it has no experience, message or pay fields). */
function pick(errors: Partial<Record<BookingField, string>>) {
  const keep: NewBookingField[] = ["item", "date", "guests", "name", "phone", "email"];
  return Object.fromEntries(Object.entries(errors).filter(([k]) => (keep as string[]).includes(k))) as Partial<Record<NewBookingField, string>>;
}
