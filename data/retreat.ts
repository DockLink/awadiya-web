/**
 * Avadiya retreat page content. Dates and prices live in data/retreats.ts.
 * Anything left empty ("" / [] / null) is hidden on the page, never shown as a blank heading.
 */

/** Nights included, e.g. 3. Shown next to "4 days" when set. */
export const nights: number | null = null;

/** Maximum group size, e.g. 12. Shown in "Who it's for" when set. */
export const groupSizeMax: number | null = null;

/** From the current avadiya.com retreat pages. */
export const included = [
  "Extended daily yoga practice",
  "Pranayama and meditation",
  "Yoga philosophy and how to live it day to day",
  "Vegetarian meals, herbal food and drinks",
  "Accommodation in our off-grid sanctuary",
  "Refreshing time at the river",
  "Guided barefoot jungle walks",
  "Sri Lanka's medicinal plants in our Ayurvedic gardens",
  "Tree planting and karma yoga",
  "Transport from Maligawila temple",
];

export const notIncluded = ["Travel to Maligawila temple (we collect you there)"];

/** Day-by-day plan. Hidden while empty. Example: { day: "Day 1", title: "Arrive and settle", text: "..." } */
export const itinerary: { day: string; title: string; text: string }[] = [];

/** Room facts, e.g. "Private and shared huts", "Mosquito nets on every bed". Hidden while empty. */
export const roomFacts: string[] = [];

/** e.g. "Vegan and gluten-free on request". Hidden while empty. */
export const dietaryNote = "";

/** Travel options. Hidden while empty. Example: { from: "Ella", time: "about 2 hours", how: "Tuk-tuk or taxi" } */
export const journeys: { from: string; time: string; how: string }[] = [];

export const meetingPoint = "Maligawila temple";

export const whatToBring = [
  "Light, comfortable clothes for yoga",
  "Swimwear for the river",
  "Sandals and shoes for walking",
  "A refillable water bottle",
  "Insect repellent and sun protection",
  "A torch for evening walks",
  "A power bank for your phone, if you have one",
];

/** Booking terms. Each line is hidden while empty. */
export const bookingTerms = {
  deposit: "", // e.g. "USD 50 deposit to hold your place"
  payment: "", // e.g. "Bank transfer, Wise or cash on arrival"
  cancellation: "", // e.g. "Full refund up to 14 days before the retreat"
};

/** Coming-soon teaser for the next location. Hidden while null. */
export const ravanaFalls: { opens: string; text: string } | null = null;
