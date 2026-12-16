import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cmsEnabled } from "@/lib/supabase/env";
import { publicClient } from "@/lib/supabase/public";
import { todayInSriLanka } from "@/lib/format";
import type { Retreat, RetreatStatus } from "@/data/retreats";
import type { PhotoSize, Section } from "@/lib/cms/ella-types";
import { retreatFallback, retreatSectionDefaults } from "@/lib/cms/retreat-fallback";
import { RETREAT_SECTION_KEYS, type ListEntry, type RetreatContent, type RetreatProgram, type RetreatSectionKey } from "@/lib/cms/retreat-types";

/** Cache tag for the Retreats page and every retreat date shown elsewhere (home, Ella, contact, booking). */
export const RETREATS_TAG = "retreats";

/* Row shapes as stored in Supabase (see supabase/migrations/0002_retreats_cms.sql). */
type ProgramRow = {
  id: string; slug: string; name: string; summary: string; days: number; nights: number | null; group_size_max: number | null;
  price_usd: number; price_note: string; location: string; guide: string; offer: string; max_guests: number;
};
type DateRow = {
  id: string; program_id: string; start_date: string; end_date: string; price_usd: number | null; price_note: string; status: string;
  spots_left: number | null; offer: string; guide: string; summary: string; location: string; max_guests: number | null;
};
type ListRow = { id: string; list_key: string; label: string; title: string; text: string; image_url: string; image_alt: string };
type SectionRow = { key: string; eyebrow: string; title: string; intro: string; image_url: string; image_alt: string; image_position: string; message: string; visible: boolean };

/**
 * Everything the Retreats page shows, plus the upcoming dates used across the site.
 * Cached; admin saves call updateTag("retreats"). Refreshed hourly so past dates drop off.
 */
export async function getRetreatContent(): Promise<RetreatContent> {
  "use cache";
  cacheTag(RETREATS_TAG);
  const today = todayInSriLanka(new Date());

  if (!cmsEnabled) {
    cacheLife("hours");
    return retreatFallback(today);
  }
  try {
    const content = await loadFromSupabase(today);
    cacheLife("hours");
    return content;
  } catch (error) {
    console.error("[cms] Retreats content could not be loaded from Supabase; using data/*.ts", error);
    cacheLife("minutes");
    return retreatFallback(today);
  }
}

async function loadFromSupabase(today: string): Promise<RetreatContent> {
  const db = publicClient();
  const [settings, sections, programs, dates, itinerary, lists, photos, faqs] = await Promise.all([
    db.from("retreat_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("page_sections").select("*").eq("page", "retreats"),
    db.from("retreat_programs").select("*").eq("published", true).order("sort"),
    db.from("retreat_dates").select("*").eq("published", true).gte("end_date", today).order("start_date"),
    db.from("retreat_itinerary").select("*").eq("published", true).order("sort"),
    db.from("list_items").select("*").eq("page", "retreats").eq("published", true).order("sort"),
    db.from("page_photos").select("*").eq("page", "retreats").eq("published", true).order("sort"),
    db.from("faqs").select("question, answer").eq("page", "retreats").eq("published", true).order("sort"),
  ]);
  for (const r of [settings, sections, programs, dates, itinerary, lists, photos, faqs]) {
    if (r.error) throw r.error;
  }

  const fallback = retreatFallback(today);
  const st = settings.data;

  const sectionMap: Record<RetreatSectionKey, Section> = { ...retreatSectionDefaults };
  for (const row of (sections.data ?? []) as SectionRow[]) {
    if (!(RETREAT_SECTION_KEYS as readonly string[]).includes(row.key)) continue;
    sectionMap[row.key as RetreatSectionKey] = {
      eyebrow: row.eyebrow,
      title: row.title,
      intro: row.intro,
      image: row.image_url ? { src: row.image_url, alt: row.image_alt, position: row.image_position } : null,
      message: row.message,
      visible: row.visible,
    };
  }

  const programList: RetreatProgram[] = ((programs.data ?? []) as ProgramRow[]).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    summary: p.summary,
    days: p.days,
    nights: p.nights,
    groupSizeMax: p.group_size_max,
    priceUsd: p.price_usd,
    priceNote: p.price_note,
    location: p.location,
    guide: p.guide,
    offer: p.offer,
    maxGuests: p.max_guests,
  }));
  const programById = new Map(programList.map((p) => [p.id, p]));

  // A date takes its retreat type's values unless it sets its own. Dates of hidden types are hidden.
  const dateList: Retreat[] = ((dates.data ?? []) as DateRow[]).flatMap((d) => {
    const p = programById.get(d.program_id);
    if (!p) return [];
    const maxGuests = d.max_guests ?? (d.spots_left != null && d.spots_left > 0 ? Math.min(d.spots_left, p.maxGuests) : p.maxGuests);
    return [
      {
        id: d.id,
        programId: p.id,
        name: p.name,
        start: d.start_date,
        end: d.end_date,
        location: d.location || p.location,
        priceUsd: d.price_usd ?? p.priceUsd,
        priceNote: d.price_note || p.priceNote,
        status: (d.spots_left === 0 ? "full" : d.status) as RetreatStatus,
        spotsLeft: d.spots_left ?? undefined,
        offer: d.offer || p.offer || undefined,
        guide: d.guide || p.guide || undefined,
        summary: d.summary || p.summary || undefined,
        maxGuests,
        nights: p.nights,
        groupSizeMax: p.groupSizeMax,
      },
    ];
  });

  const listRows = (lists.data ?? []) as ListRow[];
  const list = (key: string): ListEntry[] =>
    listRows
      .filter((l) => l.list_key === key)
      .map((l) => ({ id: l.id, label: l.label, title: l.title, text: l.text, image: l.image_url || null, imageAlt: l.image_alt }));

  const photoRows = (photos.data ?? []) as { section: string; image_url: string; image_alt: string; size: string }[];
  const photosFor = (section: string) =>
    photoRows.filter((p) => p.section === section).map((p) => ({ src: p.image_url, alt: p.image_alt, size: p.size as PhotoSize }));

  return {
    source: "cms",
    settings: st
      ? {
          included: st.included ?? [],
          notIncluded: st.not_included ?? [],
          roomFacts: st.room_facts ?? [],
          whatToBring: st.what_to_bring ?? [],
          dietaryNote: st.dietary_note,
          meetingPoint: st.meeting_point,
          directionsUrl: st.directions_url || fallback.settings.directionsUrl,
          mapQuery: st.map_query,
          deposit: st.deposit,
          payment: st.payment,
          cancellation: st.cancellation,
          seoTitle: st.seo_title || fallback.settings.seoTitle,
          seoDescription: st.seo_description || fallback.settings.seoDescription,
        }
      : fallback.settings,
    sections: sectionMap,
    programs: programList,
    dates: dateList,
    itinerary: ((itinerary.data ?? []) as { id: string; program_id: string; day_label: string; title: string; text: string }[])
      .filter((d) => programById.has(d.program_id))
      .map((d) => ({ id: d.id, programId: d.program_id, day: d.day_label, title: d.title, text: d.text })),
    whoPoints: list("who_points"),
    dayRhythm: list("day_rhythm"),
    rituals: list("rituals"),
    bookingSteps: list("booking_steps"),
    journeys: list("journeys"),
    stayPhotos: photosFor("stay"),
    foodPhotos: photosFor("food"),
    cardPhotos: photosFor("card"),
    faqs: ((faqs.data ?? []) as { question: string; answer: string }[]).map((f) => ({ q: f.question, a: f.answer })),
  };
}

/** Lowest price across upcoming dates, or across retreat types when no dates are set. */
export function fromPriceUsd(c: RetreatContent): number | null {
  const prices = c.dates.length ? c.dates.map((d) => d.priceUsd) : c.programs.map((p) => p.priceUsd);
  return prices.length ? Math.min(...prices) : null;
}
