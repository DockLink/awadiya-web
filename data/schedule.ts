/**
 * 1 World Yoga Ella — weekly class timetable.
 * One entry per class; list the days it runs. Times are Sri Lanka time, 24h.
 * While this list is empty, the page shows "Open daily 9 am – 8 pm, message us for today's classes".
 *
 * Example:
 * { id: "morning-hatha", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
 *   time: "08:00", durationMin: 90, name: "Morning Hatha", style: "Hatha", level: "All levels" },
 */
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

export type ClassStyle = "Hatha" | "Vinyasa" | "Yin" | "Sivananda" | "Sound journey";

export type ClassSlot = {
  id: string;
  days: Day[];
  time: string;
  durationMin: number;
  name: string;
  style: ClassStyle;
  level: "All levels" | "Beginner" | "Intermediate" | "Advanced";
};

export const schedule: ClassSlot[] = [];
