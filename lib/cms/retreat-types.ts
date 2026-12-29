/**
 * Shapes of the Retreats page content, from Supabase or the fallback in data/*.ts.
 * Safe to import from client components.
 */
import type { Retreat } from "@/data/retreats";
import type { Currency } from "@/lib/booking";
import type { Faq, ImageSrc, PagePhoto, Section } from "@/lib/cms/ella-types";

export const RETREAT_SECTION_KEYS = [
  "hero",
  "reviews",
  "who",
  "dates",
  "terms",
  "included",
  "day",
  "itinerary",
  "stay",
  "food",
  "rituals",
  "getting",
  "booking",
  "ravana",
  "faq",
  "band",
] as const;
export type RetreatSectionKey = (typeof RETREAT_SECTION_KEYS)[number];

export type RetreatSettings = {
  included: string[];
  notIncluded: string[];
  roomFacts: string[];
  whatToBring: string[];
  dietaryNote: string;
  meetingPoint: string;
  directionsUrl: string;
  mapQuery: string;
  deposit: string;
  payment: string;
  cancellation: string;
  seoTitle: string;
  seoDescription: string;
};

/** A retreat type, e.g. "Awakening Retreat". Dates use its values unless they set their own. */
export type RetreatProgram = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  days: number;
  nights: number | null;
  groupSizeMax: number | null;
  /** In `currency`. */
  price: number;
  currency: Currency;
  priceNote: string;
  location: string;
  guide: string;
  offer: string;
  maxGuests: number;
};

/** Title + text, with an optional label (e.g. "First light") and photo. */
export type ListEntry = { id: string; label: string; title: string; text: string; image: ImageSrc | null; imageAlt: string };

export type ItineraryDay = { id: string; programId: string; day: string; title: string; text: string };

export type RetreatContent = {
  source: "cms" | "fallback";
  settings: RetreatSettings;
  sections: Record<RetreatSectionKey, Section>;
  programs: RetreatProgram[];
  /** Upcoming dates (not yet ended), soonest first, with the retreat type's values filled in. */
  dates: Retreat[];
  itinerary: ItineraryDay[];
  whoPoints: ListEntry[];
  dayRhythm: ListEntry[];
  rituals: ListEntry[];
  bookingSteps: ListEntry[];
  /** title = from, label = how long, text = how */
  journeys: ListEntry[];
  stayPhotos: PagePhoto[];
  foodPhotos: PagePhoto[];
  /** Photos on the booking cards. */
  cardPhotos: PagePhoto[];
  faqs: Faq[];
};
