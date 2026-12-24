"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { BOOKING_STATUSES, NEXT_STATUSES, type BookingStatus } from "@/lib/booking-status";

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
