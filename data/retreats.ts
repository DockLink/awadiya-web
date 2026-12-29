/**
 * Retreat dates. Edited in the CMS at /admin/retreats; this list is only the fallback
 * used while Supabase isn't connected (see lib/cms/retreats.ts).
 */
import type { Currency } from "@/lib/booking";

export type RetreatStatus = "open" | "few" | "full";

export type Retreat = {
  id: string;
  name: string;
  /** ISO dates, Sri Lanka time. */
  start: string;
  end: string;
  location: string;
  /** In `currency`. */
  price: number;
  currency: Currency;
  priceNote: string;
  status: RetreatStatus;
  /** Leave undefined if not tracked. */
  spotsLeft?: number;
  offer?: string;
  /** Who leads it, shown as "Guided by …" on the booking card. */
  guide?: string;
  /** One or two sentences for the booking card. */
  summary?: string;
  /** Most guests per booking request. Defaults to spotsLeft, or 8. */
  maxGuests?: number;
  /** From the retreat type (CMS). */
  programId?: string;
  nights?: number | null;
  groupSizeMax?: number | null;
  /** Most participants on these dates, all bookings together (CMS). null/undefined = no limit. */
  maxParticipants?: number | null;
  /** Places already booked on the website (CMS). */
  booked?: number;
};

export const retreats: Retreat[] = [
  {
    id: "awakening-2026-12",
    name: "Awakening Retreat",
    start: "2026-12-17",
    end: "2026-12-20",
    location: "Avadiya, Maligawila",
    price: 250,
    currency: "USD",
    priceNote: "all inclusive",
    status: "open",
    offer: "Bring a friend: 20% off",
    guide: "Christina and the Avadiya team",
    summary: "Four days of digital fasting: extended daily yoga, pranayama and meditation, the river, barefoot jungle walks and our Ayurvedic gardens.",
  },
];
