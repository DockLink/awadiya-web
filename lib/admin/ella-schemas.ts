import "server-only";
import { z } from "zod";
import { supabaseUrl } from "@/lib/supabase/env";
import { DAYS, ELLA_SECTION_KEYS, EVENT_STATUSES, LEVELS } from "@/lib/cms/ella-types";

/* What the admin forms may write, table by table. Every Server Action input is checked here first. */

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (max: number, label = "This") => text(max).min(1, `${label} is required.`);
const bool = z.boolean();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time, e.g. 07:30.");
const int = (min: number, max: number) => z.coerce.number<unknown>().int("Use a whole number.").min(min, `At least ${min}.`).max(max, `At most ${max}.`);
const optionalId = z.preprocess((v) => (v === "" || v === undefined ? null : v), z.uuid().nullable());
const optionalInt = (min: number, max: number) => z.preprocess((v) => (v === "" || v === undefined || v === null ? null : v), int(min, max).nullable());
const list = (maxItems: number, maxLen: number) => z.array(text(maxLen)).max(maxItems).transform((a) => a.filter(Boolean));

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
    description: text(600),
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
    page: z.literal("ella"),
    list_key: z.enum(["quick_facts", "join_steps"]),
    title: required(80, "Title"),
    text: text(300),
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
    page: z.literal("ella"),
    section: z.literal("shala"),
    image_url: imageUrl.refine((v) => v !== "", { message: "Upload a photo." }),
    image_alt: required(200, "Describe the photo"),
    size: z.enum(["", "wide", "tall", "large"]),
    published: bool,
  }),
  faqs: z.object({
    page: z.literal("ella"),
    question: required(200, "Question"),
    answer: required(1500, "Answer"),
    published: bool,
  }),
} as const;

export type TableName = keyof typeof tableSchemas;
export const TABLES = Object.keys(tableSchemas) as TableName[];

/** Tables whose rows have a `sort` column (reorderable in the admin). */
export const SORTABLE: readonly TableName[] = ["class_styles", "class_sessions", "price_items", "list_items", "people", "page_photos", "faqs"];

export const sectionSchema = z.object({
  key: z.enum(ELLA_SECTION_KEYS),
  eyebrow: text(120),
  title: required(200, "Title"),
  intro: text(800),
  image_url: imageUrl,
  image_alt: text(200),
  image_position: position,
  message: text(300),
  visible: bool,
});

export const settingsSchema = z.object({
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
  seo_title: text(70),
  seo_description: text(170),
});
