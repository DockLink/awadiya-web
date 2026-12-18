import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cmsEnabled } from "@/lib/supabase/env";
import { publicClient } from "@/lib/supabase/public";
import { todayInSriLanka } from "@/lib/format";
import { ellaFallback } from "@/lib/cms/ella-fallback";
import {
  DAYS,
  ELLA_SECTION_KEYS,
  type ClassEvent,
  type Day,
  type EllaContent,
  type EllaSectionKey,
  type EventStatus,
  type Level,
  type PhotoSize,
  type Section,
} from "@/lib/cms/ella-types";

/** Cache tag for everything on the Ella page. Admin saves expire it. */
export const ELLA_TAG = "ella";

/* Row shapes as stored in Supabase (see prisma/schema.prisma). */
type SectionRow = { key: string; eyebrow: string; title: string; intro: string; image_url: string; image_alt: string; image_position: string; message: string; visible: boolean };
type StyleRow = { id: string; slug: string; name: string; description: string; image_url: string; image_alt: string; bookable: boolean };
type PersonRow = { id: string; name: string; role: string; bio: string; styles: string[]; photo_url: string; photo_alt: string; show_on_ella: boolean };
type SessionRow = { id: string; style_id: string; name: string; days: string[]; start_time: string; duration_min: number; level: string; teacher_id: string | null };
type EventRow = {
  id: string; title: string; event_date: string; start_time: string; duration_min: number; style_id: string | null; teacher_id: string | null;
  description: string; image_url: string; image_alt: string; price_lkr: number | null; status: string;
};

/**
 * Everything the Ella Classes page shows. Cached; an admin save calls updateTag("ella").
 * Refreshed hourly anyway, so past special classes and closures drop off on their own.
 */
export async function getEllaContent(): Promise<EllaContent> {
  "use cache";
  cacheTag(ELLA_TAG);

  if (!cmsEnabled) {
    cacheLife("hours");
    return ellaFallback();
  }

  try {
    const content = await loadFromSupabase(todayInSriLanka(new Date()));
    cacheLife("hours");
    return content;
  } catch (error) {
    console.error("[cms] Ella content could not be loaded from Supabase; using data/*.ts", error);
    cacheLife("minutes");
    return ellaFallback();
  }
}

async function loadFromSupabase(today: string): Promise<EllaContent> {
  const db = publicClient();
  const [settings, sections, lists, styles, sessions, events, closures, prices, people, photos, faqs] = await Promise.all([
    db.from("ella_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("page_sections").select("*").eq("page", "ella"),
    db.from("list_items").select("id, list_key, title, text").eq("page", "ella").eq("published", true).order("sort"),
    db.from("class_styles").select("*").eq("published", true).order("sort"),
    db.from("class_sessions").select("*").eq("published", true).order("start_time").order("sort"),
    db.from("class_events").select("*").eq("published", true).gte("event_date", today).order("event_date").order("start_time"),
    db.from("class_closures").select("closed_on, reason").gte("closed_on", today).order("closed_on"),
    db.from("price_items").select("*").eq("published", true).order("sort"),
    db.from("people").select("*").eq("published", true).order("sort"),
    db.from("page_photos").select("*").eq("page", "ella").eq("section", "shala").eq("published", true).order("sort"),
    db.from("faqs").select("question, answer").eq("page", "ella").eq("published", true).order("sort"),
  ]);
  for (const r of [settings, sections, lists, styles, sessions, events, closures, prices, people, photos, faqs]) {
    if (r.error) throw r.error;
  }

  const fallback = ellaFallback();
  const st = settings.data;

  // Sections missing in the database keep their default text, so a new section never renders blank.
  const sectionMap = { ...fallback.sections };
  for (const row of (sections.data ?? []) as SectionRow[]) {
    if (!(ELLA_SECTION_KEYS as readonly string[]).includes(row.key)) continue;
    sectionMap[row.key as EllaSectionKey] = toSection(row);
  }

  const styleRows = (styles.data ?? []) as StyleRow[];
  const personRows = (people.data ?? []) as PersonRow[];
  const styleName = new Map(styleRows.map((s) => [s.id, s.name]));
  const styleBookable = new Map(styleRows.map((s) => [s.id, s.bookable]));
  const personName = new Map(personRows.map((p) => [p.id, p.name]));
  const listRows = (lists.data ?? []) as { id: string; list_key: string; title: string; text: string }[];

  return {
    source: "cms",
    settings: st
      ? {
          openHours: st.open_hours,
          dropInPriceLkr: st.drop_in_price_lkr,
          walkInsWelcome: st.walk_ins_welcome,
          addressLine: st.address_line,
          plusCode: st.plus_code,
          mapQuery: st.map_query,
          directionsUrl: st.directions_url || fallback.settings.directionsUrl,
          walkingDirections: st.walking_directions,
          whatToBring: st.what_to_bring ?? [],
          facilities: st.facilities ?? [],
          paymentMethods: st.payment_methods ?? [],
          bookingDaysAhead: st.booking_days_ahead,
          guideText: st.guide_text,
          maxGuests: st.max_guests,
          seoTitle: st.seo_title || fallback.settings.seoTitle,
          seoDescription: st.seo_description || fallback.settings.seoDescription,
        }
      : fallback.settings,
    sections: sectionMap,
    quickFacts: listRows.filter((l) => l.list_key === "quick_facts").map(({ id, title, text }) => ({ id, title, text })),
    joinSteps: listRows.filter((l) => l.list_key === "join_steps").map(({ id, title, text }) => ({ id, title, text })),
    styles: styleRows.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      description: s.description,
      image: s.image_url || null,
      imageAlt: s.image_alt,
      bookable: s.bookable,
    })),
    sessions: ((sessions.data ?? []) as SessionRow[])
      // A session whose style is hidden is hidden too.
      .filter((s) => styleName.has(s.style_id))
      .map((s) => ({
        id: s.id,
        name: s.name,
        style: styleName.get(s.style_id) ?? "",
        days: DAYS.filter((d) => s.days.includes(d)) as Day[],
        time: s.start_time,
        durationMin: s.duration_min,
        level: s.level as Level,
        teacher: s.teacher_id ? personName.get(s.teacher_id) : undefined,
        bookable: styleBookable.get(s.style_id) ?? false,
      })),
    events: ((events.data ?? []) as EventRow[]).map(
      (e): ClassEvent => ({
        id: e.id,
        title: e.title,
        date: e.event_date,
        time: e.start_time,
        durationMin: e.duration_min,
        style: e.style_id ? styleName.get(e.style_id) : undefined,
        teacher: e.teacher_id ? personName.get(e.teacher_id) : undefined,
        description: e.description,
        image: e.image_url || null,
        imageAlt: e.image_alt,
        priceLkr: e.price_lkr,
        status: e.status as EventStatus,
      }),
    ),
    closures: ((closures.data ?? []) as { closed_on: string; reason: string }[]).map((c) => ({ date: c.closed_on, reason: c.reason })),
    prices: ((prices.data ?? []) as { id: string; name: string; price_lkr: number; unit: string; description: string; featured: boolean }[]).map((p) => ({
      id: p.id,
      name: p.name,
      priceLkr: p.price_lkr,
      unit: p.unit,
      description: p.description,
      featured: p.featured,
    })),
    teachers: personRows
      .filter((p) => p.show_on_ella)
      .map((p) => ({ id: p.id, name: p.name, role: p.role, bio: p.bio, styles: p.styles ?? [], photo: p.photo_url || null, photoAlt: p.photo_alt })),
    shalaPhotos: ((photos.data ?? []) as { image_url: string; image_alt: string; size: string }[]).map((p) => ({
      src: p.image_url,
      alt: p.image_alt,
      size: p.size as PhotoSize,
    })),
    faqs: ((faqs.data ?? []) as { question: string; answer: string }[]).map((f) => ({ q: f.question, a: f.answer })),
  };
}

function toSection(row: SectionRow): Section {
  return {
    eyebrow: row.eyebrow,
    title: row.title,
    intro: row.intro,
    image: row.image_url ? { src: row.image_url, alt: row.image_alt, position: row.image_position } : null,
    message: row.message,
    visible: row.visible,
  };
}
