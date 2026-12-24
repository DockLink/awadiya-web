import { BOOKING_STATUSES, type BookingStatus } from "@/lib/booking-status";

/** The Dashboard's sections, one per page of the site that takes bookings or gifts. */
export const SECTIONS = {
  classes: { label: "Ella classes", site: "/ella-yoga-classes" },
  retreats: { label: "Retreats", site: "/retreats" },
  donations: { label: "Donations", site: "/donate" },
} as const;
export type SectionKey = keyof typeof SECTIONS;

/** classes: day | class | list. retreats: retreat | list. donations has a single view. */
export type View = "day" | "class" | "retreat" | "list";

export type Params = {
  section: SectionKey;
  view: View;
  date: string;
  item: string;
  status: BookingStatus | "all";
  q: string;
  past: boolean;
  /** Donations: one campaign's gifts. */
  campaign: string;
  /** Donations: only gifts still waiting to be confirmed. */
  waiting: boolean;
};

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function readParams(sp: Record<string, string | string[] | undefined>, today: string): Params {
  const s = one(sp.section);
  const section: SectionKey = s === "retreats" || s === "donations" ? s : "classes";
  const v = one(sp.view);
  const status = one(sp.status);
  return {
    section,
    view: v === "list" ? "list" : section === "retreats" ? "retreat" : v === "class" ? "class" : "day",
    date: isDate(one(sp.date)) ? one(sp.date) : today,
    item: one(sp.item).slice(0, 200),
    status: (BOOKING_STATUSES as readonly string[]).includes(status) ? (status as BookingStatus) : "all",
    // Kept to letters, digits and a few signs: it goes into a PostgREST filter.
    q: one(sp.q).replace(/[^\p{L}\p{N}\s@.+-]/gu, "").trim().slice(0, 60),
    past: one(sp.past) === "1",
    campaign: one(sp.campaign).slice(0, 60),
    waiting: one(sp.waiting) === "1",
  };
}

export function href(p: Partial<Params> & { section: SectionKey }) {
  const q = new URLSearchParams({ section: p.section });
  if (p.view) q.set("view", p.view);
  if (p.date) q.set("date", p.date);
  if (p.item) q.set("item", p.item);
  if (p.status && p.status !== "all") q.set("status", p.status);
  if (p.q) q.set("q", p.q);
  if (p.past) q.set("past", "1");
  if (p.campaign) q.set("campaign", p.campaign);
  if (p.waiting) q.set("waiting", "1");
  return `/admin/dashboard?${q.toString()}`;
}
