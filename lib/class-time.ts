/**
 * Class times: the timetable stores "HH:MM" (24-hour, Sri Lanka time); the site shows "6:30 pm".
 * Client-safe, no server-only code.
 */
import { DAYS, type Day } from "@/lib/cms/ella-types";

const TZ = "Asia/Colombo";

export const DAY_NAMES: Record<Day, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

/** "HH:MM" → minutes after midnight. */
export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

/** "18:30" → "6:30 pm", "09:00" → "9:00 am". */
export function formatTime(time: string) {
  const t = toMinutes(time);
  const h = Math.floor(t / 60) % 24;
  const m = t % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** "18:30" + 90 → "20:00" */
export function endTime(time: string, minutes: number) {
  const t = toMinutes(time) + minutes;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** "9:00 – 10:30 am", "4:00 – 5:30 pm", "11:30 am – 1:00 pm" */
export function formatTimeRange(time: string, minutes: number) {
  const start = formatTime(time);
  const end = formatTime(endTime(time, minutes));
  const sameHalf = start.slice(-2) === end.slice(-2);
  return sameHalf ? `${start.slice(0, -3)} – ${end}` : `${start} – ${end}`;
}

/** Weekday of a YYYY-MM-DD date. */
export function weekdayOf(iso: string): Day {
  return DAYS[(new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7];
}

/** The current date (YYYY-MM-DD) and minutes after midnight in Sri Lanka. */
export function nowInSriLanka(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** Distinct start times across the timetable, earliest first: ["9:00 am", "4:00 pm", "6:30 pm"]. */
export function startTimes(slots: { time: string }[]) {
  return [...new Set(slots.map((s) => s.time))].sort().map(formatTime);
}
