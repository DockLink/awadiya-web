/**
 * Booking requests: shared by the booking cards, the /book page (client) and its Server Action.
 * No server-only code here.
 *
 * A booking is a request, not a payment: the team confirms by WhatsApp or email.
 */
import type { ImageSrc } from "@/lib/cms/ella-types";

export type Currency = "USD" | "LKR";

export type Bookable = {
  /** "retreat:<id>" or "class:<style id>". Used in the /book URL. */
  id: string;
  kind: "retreat" | "class";
  title: string;
  /** Eyebrow above the title, e.g. "17–20 Dec 2026" or "Every day · 9:00 am – 8:00 pm". */
  when: string;
  /** Tab the card is listed under, e.g. "December 2026". */
  group: string;
  guide?: string;
  summary: string;
  /** Small caps line under the summary, e.g. "4 days · Avadiya, Maligawila". */
  meta: string;
  /** First photo is the cover; the rest are swipeable on the card. */
  images: { src: ImageSrc; alt: string }[];
  price: number;
  currency: Currency;
  /** "per person", "per class"… */
  unit: string;
  priceNote?: string;
  status: "open" | "few" | "full";
  spotsLeft?: number;
  offer?: string;
  maxGuests: number;
  /** Retreats have fixed dates; classes ask the guest to pick a day. */
  dates: { mode: "fixed"; start: string; end: string } | { mode: "pick"; daysAhead: number; /** Days the shala is closed (YYYY-MM-DD). */ closed?: string[] };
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

/** The first day from today that isn't a closure, for a class's default day. */
export function firstOpenDay(today: string | null, item: Bookable | undefined) {
  if (!today || item?.dates.mode !== "pick") return today;
  const closed = item.dates.closed ?? [];
  return upcomingDays(today, item.dates.daysAhead + 1).find((d) => !closed.includes(d)) ?? today;
}

/** "Wed 16 Dec" */
export function formatDay(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(new Date(`${iso}T00:00:00Z`));
}

export function todayInSriLankaNow() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

/* ---------- Request values ---------- */

export const BOOKING_FIELDS = ["item", "date", "guests", "experience", "name", "phone", "email", "message"] as const;
export type BookingField = (typeof BOOKING_FIELDS)[number];
export type BookingValues = Partial<Record<BookingField, string>>;

export type BookingState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<BookingField, string>>; values: BookingValues }
  | { status: "sent"; name: string; reference: string }
  | { status: "failed"; values: BookingValues; reason: string };

export const MAX_BOOKING_MESSAGE = 2000;

export const BOOKING_EXPERIENCE = ["New to yoga", "Practise sometimes", "Practise regularly", "Mixed group"] as const;

/** Errors for the "Your booking" step. `today` is only checked when given (client side). */
export function validateSelection(v: BookingValues, item: Bookable | undefined, today?: string) {
  const errors: Partial<Record<BookingField, string>> = {};
  if (!item) {
    errors.item = "Please choose what you’d like to book.";
    return errors;
  }
  if (item.status === "full") errors.item = "This one is full. Choose other dates or join the waiting list on WhatsApp.";
  const guests = Number(v.guests);
  if (!Number.isInteger(guests) || guests < 1) errors.guests = "Please choose how many of you are coming.";
  else if (guests > item.maxGuests) errors.guests = `For more than ${item.maxGuests} guests, please message us on WhatsApp.`;
  if (item.dates.mode === "pick") {
    const date = v.date ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = "Please choose a day.";
    else if (today && (date < today || date > addDays(today, item.dates.daysAhead))) errors.date = "Please choose one of the days shown.";
    else if (item.dates.closed?.includes(date)) errors.date = "The shala is closed that day. Please choose another day.";
  }
  if (v.experience && !(BOOKING_EXPERIENCE as readonly string[]).includes(v.experience)) errors.experience = "Please choose one of the options.";
  return errors;
}

/** Errors for the "Your details" step. */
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
  if (email && (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) errors.email = "That email address doesn’t look right.";
  if (message.length > MAX_BOOKING_MESSAGE) errors.message = `Please keep your note under ${MAX_BOOKING_MESSAGE} characters.`;
  return errors;
}

/** What the guest is booking, in words: "Awakening Retreat, 17–20 Dec 2026" */
export function describeBooking(item: Bookable, v: BookingValues) {
  const when = item.dates.mode === "pick" && v.date ? formatDay(v.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : item.when;
  return `${item.title}, ${when}`;
}

/** Plain-text summary for the email and the WhatsApp fallback. */
export function bookingSummary(item: Bookable, v: BookingValues) {
  const guests = Number(v.guests) || 1;
  return [
    `Booking request: ${describeBooking(item, v)}`,
    `Guests: ${guests}`,
    `Estimated total: ${formatMoney(bookingTotal(item, guests), item.currency)} (${formatMoney(item.price, item.currency)} ${item.unit})`,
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
