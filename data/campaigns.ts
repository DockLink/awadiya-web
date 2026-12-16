/**
 * Donation campaigns shown on /donate.
 *
 * SAMPLE DATA: titles, goals, raised amounts and dates below are placeholders.
 * Replace them with Avadiya's real campaigns before launch.
 *
 * Until the donations database is built (docs/pages/07-donate.md), `raisedLkr`
 * and `donors` are updated by hand: add confirmed gifts and redeploy.
 */
import type { StaticImageData } from "next/image";
import trees from "@/public/images/donate/trees.jpg";
import reliefKitchen from "@/public/images/donate/relief-kitchen.jpg";
import herbGarden from "@/public/images/donate/herb-garden.jpg";
import dana from "@/public/images/donate/dana.jpg";
import trees2025 from "@/public/images/donate/trees-2025.jpg";

export type CampaignCategory = "relief" | "trees" | "dana" | "community";

export type Campaign = {
  slug: string;
  title: string;
  category: CampaignCategory;
  summary: string;
  image: StaticImageData;
  imageAlt: string;
  /** Where the photo focuses when cropped, CSS object-position. */
  imagePosition?: string;
  goalLkr: number;
  /** Confirmed gifts only. */
  raisedLkr: number;
  donors: number;
  /** "active" takes donations, "upcoming" is shown without a Donate button, "completed" shows the outcome. */
  status: "active" | "upcoming" | "completed";
  /** ISO dates, Sri Lanka time. */
  startDate?: string;
  endDate?: string;
  location: string;
  /** "LKR 1,000 → one native sapling…": helps donors picture their gift. */
  impact?: { amountLkr: number; label: string }[];
  /** Completed campaigns: what the money did. */
  outcome?: string;
};

export const categoryLabel: Record<CampaignCategory, string> = {
  relief: "Relief",
  trees: "Trees",
  dana: "Dana",
  community: "Community",
};

export const campaigns: Campaign[] = [
  {
    slug: "cyclone-ditwah-recovery",
    title: "Cyclone Ditwah recovery",
    category: "relief",
    summary:
      "Dry rations, clean water and home-cooked meals for families around Maligawila who are still rebuilding after Cyclone Ditwah.",
    image: reliefKitchen,
    imageAlt: "Amma preparing fresh coconut in the Avadiya kitchen",
    imagePosition: "50% 12%",
    goalLkr: 300_000,
    raisedLkr: 186_500,
    donors: 42,
    status: "active",
    endDate: "2027-01-31",
    location: "Monaragala District",
    impact: [
      { amountLkr: 1_000, label: "cooked meals for a family of five" },
      { amountLkr: 2_500, label: "a week of dry rations for one family" },
      { amountLkr: 10_000, label: "a water filter for a household" },
    ],
  },
  {
    slug: "tree-planting-2027",
    title: "Plant 200 native trees",
    category: "trees",
    summary:
      "Native fruit and shade trees along the river and village paths, planted together with guests and neighbours, and cared for until they stand on their own.",
    image: trees,
    imageAlt: "A guest and a local volunteer planting a young tree among coconut palms",
    imagePosition: "50% 55%",
    goalLkr: 200_000,
    raisedLkr: 145_000,
    donors: 31,
    status: "active",
    endDate: "2027-02-10",
    location: "Avadiya, Maligawila",
    impact: [
      { amountLkr: 1_000, label: "one native sapling and a year of care" },
      { amountLkr: 5_000, label: "five trees with fencing from cattle" },
    ],
  },
  {
    slug: "village-herb-garden",
    title: "A medicinal herb garden for the village",
    category: "community",
    summary:
      "Ayurvedic plants, raised beds and a small water tank, so village families can grow their own remedies and learn the old plant knowledge together.",
    image: herbGarden,
    imageAlt: "A woman gathering herbs from the Avadiya garden",
    imagePosition: "50% 40%",
    goalLkr: 150_000,
    raisedLkr: 38_000,
    donors: 9,
    status: "active",
    endDate: "2027-03-31",
    location: "Maligawila village",
    impact: [
      { amountLkr: 1_500, label: "ten medicinal seedlings" },
      { amountLkr: 7_500, label: "one raised bed, built and planted" },
    ],
  },
  {
    slug: "poya-dana-2027",
    title: "Poya dana for the village",
    category: "dana",
    summary:
      "A shared meal on the full moon day, cooked in our kitchen and offered to monks, elders and every family who comes.",
    image: dana,
    imageAlt: "Guests and hosts holding plates of food in the Avadiya garden",
    imagePosition: "50% 45%",
    goalLkr: 80_000,
    raisedLkr: 0,
    donors: 0,
    status: "upcoming",
    startDate: "2027-03-01",
    location: "Avadiya, Maligawila",
  },
  {
    slug: "first-100-trees-2025",
    title: "Our first 100 trees",
    category: "trees",
    summary: "Where the tree planting began: guests, neighbours and the Avadiya family planting along the river bank.",
    image: trees2025,
    imageAlt: "A guest pressing soil around a newly planted tree",
    imagePosition: "50% 45%",
    goalLkr: 100_000,
    raisedLkr: 112_500,
    donors: 27,
    status: "completed",
    endDate: "2025-08-31",
    location: "Avadiya, Maligawila",
    outcome: "112 native trees planted with 40 guests and neighbours. Most are now taller than the people who planted them.",
  },
];

export function campaignProgress(c: Pick<Campaign, "goalLkr" | "raisedLkr">) {
  const remaining = Math.max(c.goalLkr - c.raisedLkr, 0);
  const percent = c.goalLkr > 0 ? Math.min(Math.round((c.raisedLkr / c.goalLkr) * 100), 100) : 0;
  return { remaining, percent, funded: remaining === 0 };
}
