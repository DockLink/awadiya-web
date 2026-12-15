/**
 * Real guest reviews only, copied word for word from Google or TripAdvisor.
 * The Guest Voices section on the home page stays hidden while this list is empty.
 */
export type Review = {
  quote: string;
  name: string;
  country?: string;
  source: "Google" | "TripAdvisor";
  href?: string;
};

export const reviews: Review[] = [];
