/**
 * 1 World Yoga Ella — weekly class timetable (fallback when the CMS can't be reached).
 * One entry per class and start time; list the days it runs. Times are Sri Lanka time, 24h.
 * Keep in step with prisma/seed/ella.sql. The live timetable is edited in /admin/ella.
 */
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

/** Must match a class type name in data/ella.ts. */
export type ClassStyle = "Hatha" | "Vinyasa" | "Yin" | "Sivananda" | "Authentic Yoga" | "Slow Flow";

export type ClassSlot = {
  id: string;
  days: Day[];
  time: string;
  durationMin: number;
  name: string;
  style: ClassStyle;
  level: "All levels" | "Beginner" | "Intermediate" | "Advanced";
};

const slot = (id: string, time: string, name: string, style: ClassStyle, days: Day[]): ClassSlot => ({ id, days, time, durationMin: 90, name, style, level: "All levels" });

export const schedule: ClassSlot[] = [
  slot("am-vinyasa", "09:00", "Vinyasa", "Vinyasa", ["Mon", "Tue", "Wed", "Sat", "Sun"]),
  slot("am-hatha-flow", "09:00", "Hatha Flow", "Hatha", ["Thu"]),
  slot("am-authentic", "09:00", "Authentic Yoga", "Authentic Yoga", ["Fri"]),
  slot("pm-hatha", "16:00", "Hatha", "Hatha", ["Mon"]),
  slot("pm-authentic", "16:00", "Authentic Yoga", "Authentic Yoga", ["Tue", "Thu", "Sat", "Sun"]),
  slot("pm-hatha-flow", "16:00", "Hatha Flow", "Hatha", ["Wed", "Fri"]),
  slot("eve-yin-sound", "18:30", "Yin & Sound", "Yin", ["Mon", "Wed", "Sun"]),
  slot("eve-sivananda", "18:30", "Sivananda", "Sivananda", ["Tue"]),
  slot("eve-slow-flow", "18:30", "Slow Flow", "Slow Flow", ["Thu", "Sat"]),
  slot("eve-hatha", "18:30", "Hatha", "Hatha", ["Fri"]),
];
