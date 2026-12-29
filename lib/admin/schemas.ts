import "server-only";
import { z } from "zod";
import { supabaseUrl } from "@/lib/supabase/env";
import { DAYS, ELLA_SECTION_KEYS, EVENT_STATUSES, LEVELS, MAX_STYLE_DESCRIPTION } from "@/lib/cms/ella-types";
import { RETREAT_SECTION_KEYS } from "@/lib/cms/retreat-types";
import { CAMPAIGN_STATUSES, DONATE_SECTION_KEYS, GIFT_METHODS } from "@/lib/cms/donate-types";

/* What the admin forms may write, table by table. Every Server Action input is checked here first. */

/** Pages edited in the CMS so far. */
export const CMS_PAGES = ["ella", "retreats", "donate"] as const;
export type CmsPage = (typeof CMS_PAGES)[number];

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (max: number, label = "This") => text(max).min(1, `${label} is required.`);
const bool = z.boolean();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time, e.g. 07:30.");
const int = (min: number, max: number) => z.coerce.number<unknown>().int("Use a whole number.").min(min, `At least ${min}.`).max(max, `At most ${max}.`);
const optionalId = z.preprocess((v) => (v === "" || v === undefined ? null : v), z.uuid().nullable());
const optionalInt = (min: number, max: number) => z.preprocess((v) => (v === "" || v === undefined || v === null ? null : v), int(min, max).nullable());
const list = (maxItems: number, maxLen: number) => z.array(text(maxLen)).max(maxItems).transform((a) => a.filter(Boolean));
const optionalDate = z.preprocess((v) => (v === "" || v === undefined ? null : v), date.nullable());
const currency = z.enum(["USD", "LKR"], "Choose USD or LKR.");
/** "" = the retreat type's currency. */
const optionalCurrency = z.preprocess((v) => (v === "" || v === undefined ? null : v), currency.nullable());
const lkr = (s: string) => Number(s.replace(/^(?:LKR|Rs\.?)\s*/i, "").replace(/[,\s]/g, ""));

/** Impact lines, one per line, e.g. "1,000 = one native sapling and a year of care". */
const impactLines = z
  .array(text(200))
  .max(10, "At most 10 lines.")
  .transform((lines, ctx) => {
    const out: { amount_lkr: number; label: string }[] = [];
    for (const line of lines.filter(Boolean)) {
      const m = /^([^=→]+?)\s*(?:=|→|->)\s*(.+)$/.exec(line);
      const amount = m ? lkr(m[1]) : NaN;
      if (!m || !Number.isInteger(amount) || amount <= 0) {
        ctx.addIssue({ code: "custom", message: `Write each line as “1,000 = one native sapling”. Check: ${line}` });
        return z.NEVER;
      }
      out.push({ amount_lkr: amount, label: m[2].trim() });
    }
    return out.sort((a, b) => a.amount_lkr - b.amount_lkr);
  });

/** Preset gift amounts, one per line. */
const amountLines = z
  .array(text(20))
  .max(6, "At most 6 amounts.")
  .transform((lines, ctx) => {
    const out = lines.filter(Boolean).map(lkr);
    if (out.some((n) => !Number.isInteger(n) || n <= 0 || n > 10_000_000)) {
      ctx.addIssue({ code: "custom", message: "Use whole amounts in LKR, one per line, e.g. 2500." });
      return z.NEVER;
    }
    return out;
  });

/** Photos must be in /public (e.g. /images/ella/hero.jpg) or uploaded to our Supabase Storage. */
const storagePrefix = `${supabaseUrl}/storage/v1/object/public/`;
const imageUrl = text(500).refine((v) => v === "" || (v.startsWith("/") && !v.startsWith("//")) || (supabaseUrl !== "" && v.startsWith(storagePrefix)), {
  message: "Upload the photo here, or use a path like /images/ella/hero.jpg.",
});
const position = text(20).refine((v) => v === "" || /^\d{1,3}% \d{1,3}%$/.test(v), { message: "Use two percentages, e.g. 50% 40%." });

export const tableSchemas = {
  class_styles: z.object({
    slug: required(40, "A short id").regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes, e.g. kids-yoga."),
    name: required(80, "Name"),
    description: z.string().trim().max(MAX_STYLE_DESCRIPTION, `Use ${MAX_STYLE_DESCRIPTION} characters or fewer.`),
    image_url: imageUrl,
    image_alt: text(200),
    bookable: bool,
    published: bool,
  }),
  class_sessions: z.object({
    style_id: z.uuid("Choose a class type."),
    name: required(80, "Name"),
    days: z.array(z.enum(DAYS)).min(1, "Choose at least one day."),
    start_time: time,
    duration_min: int(10, 480),
    level: z.enum(LEVELS),
    teacher_id: optionalId,
    published: bool,
  }),
  class_events: z.object({
    title: required(120, "Title"),
    event_date: date,
    start_time: time,
    duration_min: int(10, 720),
    style_id: optionalId,
    teacher_id: optionalId,
    description: text(1000),
    image_url: imageUrl,
    image_alt: text(200),
    price_lkr: optionalInt(0, 1_000_000),
    status: z.enum(EVENT_STATUSES),
    published: bool,
  }),
  class_closures: z.object({
    closed_on: date,
    reason: text(120),
  }),
  price_items: z.object({
    name: required(80, "Name"),
    price_lkr: int(0, 1_000_000),
    unit: text(40),
    description: text(300),
    featured: bool,
    published: bool,
  }),
  list_items: z.object({
    page: z.enum(CMS_PAGES),
    list_key: z.enum(["quick_facts", "join_steps", "who_points", "day_rhythm", "rituals", "booking_steps", "journeys", "promises", "help_ways"]),
    label: text(60).default(""),
    title: required(120, "Title"),
    text: text(600),
    image_url: imageUrl.default(""),
    image_alt: text(200).default(""),
    published: bool,
  }),
  people: z.object({
    name: required(80, "Name"),
    role: text(120),
    bio: text(1200),
    styles: list(12, 40),
    photo_url: imageUrl,
    photo_alt: text(200),
    show_on_ella: bool,
    show_on_story: bool,
    published: bool,
  }),
  page_photos: z.object({
    page: z.enum(CMS_PAGES),
    section: z.enum(["shala", "stay", "food", "card"]),
    image_url: imageUrl.refine((v) => v !== "", { message: "Upload a photo." }),
    image_alt: required(200, "Describe the photo"),
    size: z.enum(["", "wide", "tall", "large"]),
    published: bool,
  }),
  faqs: z.object({
    page: z.enum(CMS_PAGES),
    question: required(200, "Question"),
    answer: required(1500, "Answer"),
    published: bool,
  }),
  retreat_programs: z.object({
    slug: required(40, "A short id").regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes, e.g. jungle-reset."),
    name: required(80, "Name"),
    summary: text(400),
    days: int(1, 60),
    nights: optionalInt(0, 60),
    group_size_max: optionalInt(1, 500),
    price_usd: int(0, 10_000_000),
    currency: z.preprocess((v) => (v === "" || v === undefined || v === null ? "USD" : v), currency),
    price_note: text(60),
    location: text(80),
    guide: text(120),
    offer: text(80),
    max_guests: int(1, 50),
    published: bool,
  }),
  retreat_dates: z
    .object({
      program_id: z.uuid("Choose a retreat type."),
      start_date: date,
      end_date: date,
      price_usd: optionalInt(0, 10_000_000),
      currency: optionalCurrency,
      price_note: text(60),
      status: z.enum(["open", "few", "full"]),
      spots_left: optionalInt(0, 200),
      offer: text(80),
      guide: text(120),
      summary: text(400),
      location: text(80),
      max_guests: optionalInt(1, 50),
      max_participants: optionalInt(1, 500),
      published: bool,
    })
    .refine((v) => v.end_date >= v.start_date, { message: "The last day must be on or after the first day.", path: ["end_date"] })
    .refine((v) => v.currency === null || v.price_usd !== null, { message: "Add this date’s price in that currency, or choose “Same as the retreat type”.", path: ["price_usd"] }),
  donation_campaigns: z
    .object({
      slug: required(60, "A short id").regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes, e.g. tree-planting-2027."),
      title: required(120, "Title"),
      category: text(30),
      summary: required(600, "Summary"),
      image_url: imageUrl.refine((v) => v !== "", { message: "Upload a photo." }),
      image_alt: required(200, "Describe the photo"),
      image_position: position,
      goal_lkr: int(1, 100_000_000),
      status: z.enum(CAMPAIGN_STATUSES),
      start_date: optionalDate,
      end_date: optionalDate,
      location: text(80),
      impacts: impactLines,
      outcome: text(800),
      published: bool,
    })
    .refine((v) => !v.start_date || !v.end_date || v.end_date >= v.start_date, { message: "The end date must be on or after the start date.", path: ["end_date"] }),
  donations: z.object({
    campaign_id: z.uuid("Choose a campaign."),
    amount_lkr: int(1, 100_000_000),
    donors: int(0, 10_000),
    received_on: date,
    donor_name: text(120),
    method: z.enum(GIFT_METHODS),
    reference: text(40),
    confirmed: bool,
    note: text(500),
  }),
  retreat_itinerary: z.object({
    program_id: z.uuid("Choose a retreat type."),
    day_label: required(30, "Day"),
    title: required(120, "Title"),
    text: text(1500),
    published: bool,
  }),
} as const;

export type TableName = keyof typeof tableSchemas;
export const TABLES = Object.keys(tableSchemas) as TableName[];

/** Tables whose rows have a `sort` column (reorderable in the admin). */
export const SORTABLE: readonly TableName[] = ["class_styles", "class_sessions", "price_items", "list_items", "people", "page_photos", "faqs", "retreat_programs", "retreat_itinerary", "donation_campaigns"];

/** Which pages' caches a table feeds. Shared tables refresh every CMS page. */
export function tagsFor(table: TableName): readonly CmsPage[] {
  if (table.startsWith("class_") || table === "price_items") return ["ella"];
  if (table.startsWith("retreat_")) return ["retreats"];
  if (table.startsWith("donation")) return ["donate"];
  return CMS_PAGES;
}

export const sectionKeys: Record<CmsPage, readonly string[]> = { ella: ELLA_SECTION_KEYS, retreats: RETREAT_SECTION_KEYS, donate: DONATE_SECTION_KEYS };

export const sectionSchema = z.object({
  key: text(40),
  eyebrow: text(120),
  title: required(200, "Title"),
  intro: text(1500),
  image_url: imageUrl,
  image_alt: text(200),
  image_position: position,
  // Not trimmed at the end: “Hi, I'd like to join ” is followed by the class name.
  message: z.string().max(300, "Keep this under 300 characters.").transform((v) => v.trimStart()),
  visible: bool,
});

export const ellaSettingsSchema = z.object({
  open_hours: required(60, "Opening hours"),
  drop_in_price_lkr: int(0, 1_000_000),
  walk_ins_welcome: z.enum(["yes", "no", "unknown"]).transform((v) => (v === "unknown" ? null : v === "yes")),
  address_line: required(120, "Address"),
  plus_code: text(40),
  map_query: required(160, "Map search"),
  directions_url: text(500).refine((v) => v === "" || /^https:\/\//.test(v), { message: "Use a full https:// link." }),
  walking_directions: text(1000),
  what_to_bring: list(15, 120),
  facilities: list(15, 120),
  payment_methods: list(10, 40),
  booking_days_ahead: int(1, 90),
  guide_text: text(120),
  max_guests: int(1, 50),
  class_capacity: int(1, 500),
  seo_title: text(70),
  seo_description: text(200),
});

export const retreatSettingsSchema = z.object({
  included: list(30, 160),
  not_included: list(20, 160),
  room_facts: list(20, 160),
  what_to_bring: list(20, 160),
  dietary_note: text(300),
  meeting_point: required(80, "Meeting point"),
  directions_url: text(500).refine((v) => v === "" || /^https:\/\//.test(v), { message: "Use a full https:// link." }),
  map_query: required(160, "Map search"),
  deposit: text(200),
  payment: text(200),
  cancellation: text(300),
  seo_title: text(70),
  seo_description: text(200),
});

export const donateSettingsSchema = z.object({
  bank_account_name: text(120),
  bank_name: text(120),
  bank_branch: text(120),
  bank_account_number: text(40),
  bank_note: text(300),
  gift_presets: amountLines,
  min_gift_lkr: int(0, 1_000_000),
  share_message: text(300),
  seo_title: text(70),
  seo_description: text(200),
});

/** Partial: a form may save only some settings (e.g. just the "included" lists). */
export const settingsSchemas = { ella: ellaSettingsSchema.partial(), retreats: retreatSettingsSchema.partial(), donate: donateSettingsSchema.partial() } as const;
export const settingsTables = { ella: "ella_settings", retreats: "retreat_settings", donate: "donate_settings" } as const;
