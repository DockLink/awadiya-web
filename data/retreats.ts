/**
 * Retreat dates. Add a new object for each date; past dates hide automatically.
 * Updating availability is a one-line edit to `status` or `spotsLeft`.
 */
export type RetreatStatus = "open" | "few" | "full";

export type Retreat = {
  id: string;
  name: string;
  /** ISO dates, Sri Lanka time. */
  start: string;
  end: string;
  location: string;
  priceUsd: number;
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
};

export const retreats: Retreat[] = [
  {
    id: "awakening-2026-12",
    name: "Awakening Retreat",
    start: "2026-12-17",
    end: "2026-12-20",
    location: "Avadiya, Maligawila",
    priceUsd: 250,
    priceNote: "all inclusive",
    status: "open",
    offer: "Bring a friend: 20% off",
    guide: "Christina and the Avadiya team",
    summary: "Four days of digital fasting: extended daily yoga, pranayama and meditation, the river, barefoot jungle walks and our Ayurvedic gardens.",
  },
];
