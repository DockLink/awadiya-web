import { toMinutes } from "@/lib/class-time";

/* Keeps the weekly timetable to one class at a time (used by saveRecord and setPublished). */

export type TimetableEntry = { name: string; style_id: string; start_time: string; duration_min: number; days: string[]; published: boolean };
export type SavedTimetableEntry = TimetableEntry & { id: string };
export const TIMETABLE_COLUMNS = "id, name, style_id, start_time, duration_min, days, published";

/** Capitals and extra spaces don't make a different class. */
const sameName = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

/**
 * Why this class can't go on the timetable, or null when it can. On a day they share:
 * - the same class (name and type) at the same start time is a duplicate, even if one is hidden;
 * - two classes shown on the site can't overlap. Hidden ones may, so a class can be swapped for another.
 * `id` is the entry being edited (null for a new one), so it never clashes with itself.
 */
export function timetableClash(entry: TimetableEntry, id: string | null, saved: SavedTimetableEntry[]): string | null {
  const start = toMinutes(entry.start_time);
  for (const s of saved) {
    if (s.id === id) continue;
    const shared = s.days.filter((d) => entry.days.includes(d));
    if (shared.length === 0) continue;
    const sStart = toMinutes(s.start_time);
    const duplicate = sStart === start && s.style_id === entry.style_id && sameName(s.name, entry.name);
    const overlap = entry.published && s.published && start < sStart + s.duration_min && sStart < start + entry.duration_min;
    if (!duplicate && !overlap) continue;
    const days = shared.length === 7 ? "every day" : `on ${shared.join(", ")}`;
    const what = `“${s.name}” (${s.start_time.slice(0, 5)}, ${s.duration_min} min${s.published ? "" : ", hidden"})`;
    return duplicate
      ? `${what} is already on the timetable ${days}. Edit that class instead, or choose another time or day.`
      : `${what} is already in this time slot ${days}. Choose another time or day, or hide that class first.`;
  }
  return null;
}
