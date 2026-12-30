/**
 * Booking requests: shared by the booking cards, the /book page (client) and its Server Action.
 * No server-only code here.
 *
 * A booking is a request the team confirms by WhatsApp or email, or, when OnePay is set up,
 * paid online straight away (pay = "online", see lib/payments/): Ella classes in LKR,
 * retreats in their own currency (USD or LKR, set in the CMS).
 */
import type { Day, ImageSrc, Level } from "@/lib/cms/ella-types";
import { formatTime, formatTimeRange, toMinutes, weekdayOf } from "@/lib/class-time";

export type Currency = "USD" | "LKR";

export type Bookable = {
  /** "retreat:<date id>", "class:<timetable class id>" or "event:<special class id>". Used in the /book URL. */
  id: string;
  kind: "retreat" | "class";
  title: string;
  /** Eyebrow above the title, e.g. "17–20 Dec 2026" or "9:00 – 10:30 am". */
  when: string;
  /** Tab the card is listed under, e.g. "December 2026". */
  group: string;
  guide?: string;
  summary: string;
  /** Small caps line under the summary, e.g. "4 days · Avadiya, Maligawila". */
  meta: string;
  /** Ella classes: who the class is for, e.g. "Intermediate". */
  level?: Level;
  /** First photo is the cover; the rest are swipeable on the card. */
  images: { src: ImageSrc; alt: string }[];
  price: number;
  currency: Currency;
  /** "per person", "per class"… */
  unit: string;
  priceNote?: string;
  status: "open" | "few" | "full";
  spotsLeft?: number;
  /** Retreats: most people on these dates, all bookings together. Undefined: no limit. */
  capacity?: number;
  offer?: string;
  maxGuests: number;
  /** Retreats have fixed dates; a class runs at a set time on some weekdays, and the guest picks the day. */
  dates:
    | { mode: "fixed"; start: string; end: string }
    | {
        mode: "weekly";
        days: Day[];
        /** "HH:MM", Sri Lanka time */
        time: string;
        durationMin: number;
        daysAhead: number;
        /** Special classes: the one date it runs (YYYY-MM-DD). */
        on?: string;
        /** Days the shala is closed (YYYY-MM-DD). */
        closed?: string[];
        /** Most people in this class on one day, all bookings together. Undefined: no limit. */
        capacity?: number;
        /** Places already booked, by day (YYYY-MM-DD). */
        booked?: Record<string, number>;
      };
};

export const formatMoney = (n: number, currency: Currency) => `${currency} ${n.toLocaleString("en-US")}`;

export function bookingTotal(item: Bookable, guests: number) {
  return item.price * guests;
}

/* ---------- Days for classes ---------- */

const TZ = "Asia/Colombo";

/** YYYY-MM-DD plus n days (calendar maths in UTC, so no DST surprises). */
export function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function upcomingDays(today: string, count: number) {
  return Array.from({ length: count }, (_, i) => addDays(today, i));
}

/** True when a weekly class runs on this date: one of its weekdays, and the shala isn't closed. */
export function classRunsOn(item: Pick<Bookable, "dates">, date: string) {
  if (item.dates.mode !== "weekly") return false;
  if (item.dates.on) return date === item.dates.on;
  return item.dates.days.includes(weekdayOf(date)) && !(item.dates.closed ?? []).includes(date);
}

/** True when a class runs on `date` and `date` is within its booking window from `today`. */
export const classBookableOn = (item: Bookable, date: string, today: string) =>
  item.dates.mode === "weekly" && classRunsOn(item, date) && date <= addDays(today, item.dates.daysAhead);

/** True when the class on `date` has already started (Sri Lanka time). */
export function classStarted(item: Bookable, date: string, now: { date: string; minutes: number }) {
  if (item.dates.mode !== "weekly") return false;
  return date < now.date || (date === now.date && toMinutes(item.dates.time) <= now.minutes);
}

/**
 * Places still free: in a class on `date`, or on a retreat's dates (spotsLeft).
 * null when there is no limit.
 */
export function placesLeft(item: Pick<Bookable, "dates" | "spotsLeft">, date?: string): number | null {
  if (item.dates.mode === "weekly") {
    const { capacity, booked } = item.dates;
    if (capacity == null || !date) return null;
    return Math.max(0, capacity - (booked?.[date] ?? 0));
  }
  return typeof item.spotsLeft === "number" ? Math.max(0, item.spotsLeft) : null;
}

/** "20 of 25 places left" for a class on `date`, or a retreat, for guests to see. null when there is no limit. */
export function placesLabel(item: Bookable, date?: string) {
  const capacity = item.dates.mode === "weekly" ? item.dates.capacity : item.capacity;
  if (capacity == null || (item.dates.mode === "weekly" && !date)) return null;
  const left = placesLeft(item, date) ?? capacity;
  return `${left} of ${capacity} ${capacity === 1 ? "place" : "places"} left`;
}

/** True when a class is fully booked on `date`. */
export const classFull = (item: Bookable, date: string) => item.dates.mode === "weekly" && placesLeft(item, date) === 0;

/** Most guests one booking can have: the per-booking limit, and no more than the places left. */
export function guestLimit(item: Bookable, date?: string) {
  const left = placesLeft(item, date);
  return left != null && left > 0 ? Math.min(item.maxGuests, left) : item.maxGuests;
}

/** The next day a class can still be booked (not started, not full), for its default day. */
export function firstOpenDay(now: { date: string; minutes: number } | null, item: Bookable | undefined) {
  if (!now || item?.dates.mode !== "weekly") return null;
  return upcomingDays(now.date, item.dates.daysAhead + 1).find((d) => classRunsOn(item, d) && !classStarted(item, d, now) && !classFull(item, d)) ?? null;
}

/** "Wed 16 Dec" */
export function formatDay(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(new Date(`${iso}T00:00:00Z`));
}

export function todayInSriLankaNow() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

/* ---------- Request values ---------- */

export const BOOKING_FIELDS = ["item", "date", "guests", "experience", "name", "phone", "email", "message", "pay"] as const;
export type BookingField = (typeof BOOKING_FIELDS)[number];
export type BookingValues = Partial<Record<BookingField, string>>;

export type BookingState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<BookingField, string>>; values: BookingValues }
  | { status: "sent"; name: string; reference: string }
  /** Online payment started: the browser goes to OnePay's page. */
  | { status: "pay"; url: string; reference: string }
  | { status: "failed"; values: BookingValues; reason: string };

export const MAX_BOOKING_MESSAGE = 2000;

export const BOOKING_EXPERIENCE = ["New to yoga", "Practise sometimes", "Practise regularly", "Mixed group"] as const;

/** Errors for the "Your booking" step. Dates are only checked against `now` when it is given. */
export function validateSelection(v: BookingValues, item: Bookable | undefined, now?: { date: string; minutes: number }) {
  const errors: Partial<Record<BookingField, string>> = {};
  if (!item) {
    errors.item = "Please choose what you’d like to book.";
    return errors;
  }
  if (item.status === "full") errors.item = "This one is full. Choose other dates or join the waiting list on WhatsApp.";
  const left = item.status === "full" ? null : placesLeft(item, v.date);
  const guests = Number(v.guests);
  if (!Number.isInteger(guests) || guests < 1) errors.guests = "Please choose how many of you are coming.";
  else if (left === 0 && item.dates.mode === "fixed") errors.item = "This one is full. Choose other dates or join the waiting list on WhatsApp.";
  else if (left != null && left > 0 && guests > left)
    errors.guests = `Only ${left} ${left === 1 ? "place is" : "places are"} left${item.dates.mode === "weekly" ? " in this class" : ""}. Please choose fewer guests.`;
  else if (guests > item.maxGuests) errors.guests = `For more than ${item.maxGuests} guests, please message us on WhatsApp.`;
  if (item.dates.mode === "weekly") {
    const date = v.date ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = "Please choose a day.";
    else if (item.dates.closed?.includes(date)) errors.date = "The shala is closed that day. Please choose another day.";
    else if (!classRunsOn(item, date)) errors.date = `${item.title} doesn’t run on that day. Please choose another class or day.`;
    else if (now && date > addDays(now.date, item.dates.daysAhead)) errors.date = "Please choose one of the days shown.";
    else if (now && classStarted(item, date, now)) errors.date = "That class has already started. Please choose a later class.";
    else if (left === 0) errors.date = `${item.title} is fully booked that day. Please choose another day or class.`;
  }
  if (v.experience && !(BOOKING_EXPERIENCE as readonly string[]).includes(v.experience)) errors.experience = "Please choose one of the options.";
  return errors;
}

/** Ella classes and retreats with a price can be paid online when OnePay is set up. */
export const canPayOnline = (item: Bookable | undefined) => Boolean(item && item.price > 0 && (item.currency === "LKR" || item.currency === "USD"));

/** Errors for the "Your details" step. Paying online needs an email (OnePay sends the receipt there). */
export function validateDetails(v: BookingValues) {
  const errors: Partial<Record<BookingField, string>> = {};
  const name = v.name?.trim() ?? "";
  const phone = v.phone?.trim() ?? "";
  const email = v.email?.trim() ?? "";
  const message = v.message?.trim() ?? "";
  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > 100) errors.name = "Please keep your name under 100 characters.";
  if (!phone) errors.phone = "Please add your WhatsApp or phone number so we can confirm.";
  else if (phone.length > 40 || !/^\+?[\d\s()./-]{6,}$/.test(phone) || phone.replace(/\D/g, "").length < 6)
    errors.phone = "That number doesn’t look right. Include your country code, e.g. +44 7700 900123.";
  if (!email && v.pay === "online") errors.email = "Please add your email: your payment receipt goes there.";
  else if (email && (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) errors.email = "That email address doesn’t look right.";
  if (message.length > MAX_BOOKING_MESSAGE) errors.message = `Please keep your note under ${MAX_BOOKING_MESSAGE} characters.`;
  return errors;
}

/** What the guest is booking, in words: "Awakening Retreat, 17–20 Dec 2026" or "Vinyasa, Monday 21 December 2026 at 9:00 am" */
export function describeBooking(item: Bookable, v: BookingValues) {
  if (item.dates.mode === "weekly" && v.date) {
    return `${item.title}, ${formatDay(v.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} at ${formatTime(item.dates.time)}`;
  }
  return `${item.title}, ${item.when}`;
}

/** "Mon 21 Dec · 9:00 – 10:30 am" for a class on a date. */
export function classWhen(item: Bookable, date: string) {
  if (item.dates.mode !== "weekly") return item.when;
  return `${formatDay(date)} · ${formatTimeRange(item.dates.time, item.dates.durationMin)}`;
}

/**
 * Plain-text summary for the emails and the WhatsApp fallback.
 * `paid`: for a booking paid by card, so it reads "Booking" and "Total" instead of a request's estimate.
 */
export function bookingSummary(item: Bookable, v: BookingValues, { paid = false } = {}) {
  const guests = Number(v.guests) || 1;
  return [
    `${paid ? "Booking" : "Booking request"}: ${describeBooking(item, v)}`,
    `Guests: ${guests}`,
    `${paid ? "Total" : "Estimated total"}: ${formatMoney(bookingTotal(item, guests), item.currency)} (${formatMoney(item.price, item.currency)} ${item.unit})`,
    item.offer ? `Offer: ${item.offer}` : null,
    v.experience ? `Yoga experience: ${v.experience}` : null,
    "",
    `Name: ${v.name ?? ""}`,
    `Phone / WhatsApp: ${v.phone ?? ""}`,
    v.email ? `Email: ${v.email}` : null,
    v.message ? `\n${v.message}` : null,
  ]
    .filter((l): l is string => l !== null)
    .join("\n");
}

/** /book link for a card's "Reserve" button. */
export function bookHref(item: Bookable, guests: number, date?: string) {
  const q = new URLSearchParams({ item: item.id, guests: String(guests) });
  if (date) q.set("date", date);
  return `/book?${q.toString()}`;
}
