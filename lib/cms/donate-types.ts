/**
 * Shapes of the Donate page content, all from Supabase (edited in /admin/donate).
 * Safe to import from client components.
 */
import type { Faq, Section } from "@/lib/cms/ella-types";
import type { ListEntry } from "@/lib/cms/retreat-types";

export const DONATE_SECTION_KEYS = ["hero", "promises", "campaigns", "upcoming", "completed", "help", "faq", "band"] as const;
export type DonateSectionKey = (typeof DONATE_SECTION_KEYS)[number];

export const CAMPAIGN_STATUSES = ["active", "upcoming", "completed"] as const;
export const GIFT_METHODS = ["bank", "cash", "whatsapp", "online", "other"] as const;

/** Names used in the CMS (Donate and Dashboard). */
export const CAMPAIGN_STATUS_LABEL: Record<string, string> = { active: "Open for gifts", upcoming: "Starting soon", completed: "Completed" };
export const GIFT_METHOD_LABEL: Record<string, string> = { bank: "Bank transfer", cash: "Cash", whatsapp: "Arranged on WhatsApp", online: "Online payment", other: "Other" };

export type BankDetails = { accountName: string; bank: string; branch: string; accountNumber: string };

/** What the Donate button needs: bank details and amount choices. */
export type GivingOptions = { bank: BankDetails; bankNote: string; presets: number[]; minLkr: number };

export type DonateSettings = GivingOptions & {
  /** WhatsApp text for "Share on WhatsApp"; {link} becomes the page address. */
  shareMessage: string;
  seoTitle: string;
  seoDescription: string;
};

/** One campaign as the page shows it. Raised amount and donors are added up from confirmed gifts. */
export type Campaign = {
  id: string;
  slug: string;
  title: string;
  /** Shown as a tag on the photo, e.g. "Trees". */
  category: string;
  summary: string;
  image: string;
  imageAlt: string;
  /** Where the photo focuses when cropped, CSS object-position. */
  imagePosition?: string;
  goalLkr: number;
  /** Confirmed gifts only. */
  raisedLkr: number;
  donors: number;
  /** "active" takes donations, "upcoming" is shown without a Donate button, "completed" shows the outcome. */
  status: (typeof CAMPAIGN_STATUSES)[number];
  /** ISO dates, Sri Lanka time. */
  startDate?: string;
  endDate?: string;
  location: string;
  /** "LKR 1,000 → one native sapling…": helps donors picture their gift. */
  impact?: { amountLkr: number; label: string }[];
  /** Completed campaigns: what the money did. */
  outcome?: string;
};

export function campaignProgress(c: Pick<Campaign, "goalLkr" | "raisedLkr">) {
  const remaining = Math.max(c.goalLkr - c.raisedLkr, 0);
  const percent = c.goalLkr > 0 ? Math.min(Math.round((c.raisedLkr / c.goalLkr) * 100), 100) : 0;
  return { remaining, percent, funded: remaining === 0 };
}

export type DonateContent = {
  settings: DonateSettings;
  sections: Record<DonateSectionKey, Section>;
  /** Published campaigns in admin order, with raised amounts and donors added up from gifts. */
  campaigns: Campaign[];
  promises: ListEntry[];
  helpWays: ListEntry[];
  faqs: Faq[];
};
