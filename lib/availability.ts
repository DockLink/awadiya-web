import "server-only";
import { cache } from "react";
import { cmsEnabled } from "@/lib/supabase/env";
import { publicClient } from "@/lib/supabase/public";
import { todayInSriLanka } from "@/lib/format";
import { addDays } from "@/lib/booking";

/** Places already taken, by booked item and day: `places.get("class:<id>")?.get("2026-12-21")`. */
export type BookedPlaces = Map<string, Map<string, number>>;

/**
 * Places booked on the website per class day and per retreat date, from the bookings table
 * through booked_places() (prisma/migrations/0005_capacity), which returns counts only.
 * Requests, confirmed and paid bookings count; an online booking waiting for its card payment
 * holds its places for an hour; cancelled ones don't count.
 *
 * If the counts can't be read (Supabase not set up, or the migration not applied yet), this
 * returns null and the pages keep working without the limit, as before.
 */
export const getBookedPlaces = cache(async (): Promise<BookedPlaces | null> => {
  if (!cmsEnabled) return null;
  // Retreats are counted from their first day, which may already be behind us.
  const from = addDays(todayInSriLanka(new Date()), -60);
  try {
    const { data, error } = await publicClient().rpc("booked_places", { from_date: from });
    if (error) throw error;
    const places: BookedPlaces = new Map();
    for (const r of (data ?? []) as { item_id: string; start_date: string; places: number }[]) {
      const byDay = places.get(r.item_id) ?? new Map<string, number>();
      byDay.set(r.start_date, Number(r.places) || 0);
      places.set(r.item_id, byDay);
    }
    return places;
  } catch (error) {
    console.error("[availability] booked places could not be read; booking limits are off until they can.", error);
    return null;
  }
});

/** Places taken for one item on one day. */
export const bookedOn = (places: BookedPlaces | null, itemId: string, day: string) => places?.get(itemId)?.get(day) ?? 0;

/** Places taken per day for one item, as a plain object for client components. */
export const bookedByDay = (places: BookedPlaces | null, itemId: string): Record<string, number> =>
  Object.fromEntries(places?.get(itemId) ?? []);
