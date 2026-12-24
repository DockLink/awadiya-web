/**
 * Shapes of the Donate page content, from Supabase or the fallback in data/*.ts.
 * Safe to import from client components.
 */
import type { Campaign } from "@/data/campaigns";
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

export type DonateContent = {
  source: "cms" | "fallback";
  settings: DonateSettings;
  sections: Record<DonateSectionKey, Section>;
  /** Published campaigns in admin order, with raised amounts and donors added up from gifts. */
  campaigns: (Campaign & { id: string })[];
  promises: ListEntry[];
  helpWays: ListEntry[];
  faqs: Faq[];
};
