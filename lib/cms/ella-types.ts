/**
 * Shapes of the Ella Classes page content, whether it comes from Supabase or the
 * fallback in data/*.ts. Safe to import from client components.
 */
import type { StaticImageData } from "next/image";

/** A Supabase Storage URL, a /public path such as "/images/ella/hero.jpg", or a static import. */
export type ImageSrc = string | StaticImageData;

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

export const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"] as const;
export type Level = (typeof LEVELS)[number];

export const EVENT_STATUSES = ["open", "few", "full", "cancelled"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export type Section = {
  eyebrow: string;
  title: string;
  intro: string;
  image: { src: ImageSrc; alt: string; position: string } | null;
  /** WhatsApp message or button text, depending on the section. */
  message: string;
  visible: boolean;
};

export const ELLA_SECTION_KEYS = [
  "hero",
  "reviews",
  "book",
  "styles",
  "schedule",
  "events",
  "prices",
  "passes",
  "join",
  "teachers",
  "shala",
  "find",
  "faq",
  "crosssell",
  "band",
] as const;
export type EllaSectionKey = (typeof ELLA_SECTION_KEYS)[number];

export type EllaSettings = {
  openHours: string;
  dropInPriceLkr: number;
  walkInsWelcome: boolean | null;
  addressLine: string;
  plusCode: string;
  mapQuery: string;
  directionsUrl: string;
  walkingDirections: string;
  whatToBring: string[];
  facilities: string[];
  paymentMethods: string[];
  bookingDaysAhead: number;
  guideText: string;
  maxGuests: number;
  /** Most people in one class on one day, all bookings together. */
  classCapacity: number;
  seoTitle: string;
  seoDescription: string;
};

export type ListItem = { id: string; title: string; text: string };

export type ClassStyle = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: ImageSrc | null;
  imageAlt: string;
  bookable: boolean;
};

/** One line of the weekly timetable. */
export type ClassSession = {
  id: string;
  name: string;
  style: string;
  days: Day[];
  /** "HH:MM", Sri Lanka time */
  time: string;
  durationMin: number;
  level: Level;
  teacher?: string;
  /** Its class type can be booked online. */
  bookable: boolean;
};

/** A one-off class on a set date. */
export type ClassEvent = {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  time: string;
  durationMin: number;
  style?: string;
  teacher?: string;
  description: string;
  image: ImageSrc | null;
  imageAlt: string;
  /** null = the standard drop-in price */
  priceLkr: number | null;
  status: EventStatus;
};

export type Closure = { date: string; reason: string };

export type PriceItem = { id: string; name: string; priceLkr: number; unit: string; description: string; featured: boolean };

export type Teacher = { id: string; name: string; role: string; bio: string; styles: string[]; photo: ImageSrc | null; photoAlt: string };

export type PhotoSize = "" | "wide" | "tall" | "large";
export type PagePhoto = { src: ImageSrc; alt: string; size: PhotoSize };

export type Faq = { q: string; a: string };

export type EllaContent = {
  source: "cms" | "fallback";
  settings: EllaSettings;
  sections: Record<EllaSectionKey, Section>;
  quickFacts: ListItem[];
  joinSteps: ListItem[];
  styles: ClassStyle[];
  sessions: ClassSession[];
  /** Upcoming only, soonest first. */
  events: ClassEvent[];
  /** Upcoming only, soonest first. */
  closures: Closure[];
  prices: PriceItem[];
  teachers: Teacher[];
  shalaPhotos: PagePhoto[];
  faqs: Faq[];
};

/** Bento tile classes for a photo size. */
export const photoSpan: Record<PhotoSize, string> = {
  "": "",
  wide: "col-span-2",
  tall: "row-span-2",
  large: "col-span-2 row-span-2",
};

/** "blur" only works for static imports; uploaded photos fade in instead. */
export const placeholderFor = (src: ImageSrc) => (typeof src === "string" ? "empty" : "blur");

/** Longest class type description: it is shown in a narrow card on the Ella page. */
export const MAX_STYLE_DESCRIPTION = 200;
