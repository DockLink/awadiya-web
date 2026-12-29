import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { cmsEnabled } from "@/lib/supabase/env";
import { publicClient } from "@/lib/supabase/public";
import { todayInSriLanka } from "@/lib/format";
import { bookedOn, getBookedPlaces } from "@/lib/availability";
import type { Retreat, RetreatStatus } from "@/data/retreats";
import type { Currency } from "@/lib/booking";
import type { PhotoSize, Section } from "@/lib/cms/ella-types";
import { retreatFallback, retreatSectionDefaults } from "@/lib/cms/retreat-fallback";
import { RETREAT_SECTION_KEYS, type ListEntry, type RetreatContent, type RetreatProgram, type RetreatSectionKey } from "@/lib/cms/retreat-types";

/* Row shapes as stored in Supabase (see prisma/schema.prisma). */
type ProgramRow = {
  id: string; slug: string; name: string; summary: string; days: number; nights: number | null; group_size_max: number | null;
  price_usd: number; price_note: string; location: string; guide: string; offer: string; max_guests: number;
  /** Added in migration 0006_retreat_currency: undefined until it is applied. */
  currency?: string;
};
type DateRow = {
  id: string; program_id: string; start_date: string; end_date: string; price_usd: number | null; price_note: string; status: string;
  spots_left: number | null; offer: string; guide: string; summary: string; location: string; max_guests: number | null;
  /** Added in migration 0005_capacity: undefined until it is applied. */
  max_participants?: number | null;
  /** Added in migration 0006_retreat_currency: undefined until it is applied. */
  currency?: string | null;
};
type ListRow = { id: string; list_key: string; label: string; title: string; text: string; image_url: string; image_alt: string };
type SectionRow = { key: string; eyebrow: string; title: string; intro: string; image_url: string; image_alt: string; image_position: string; message: string; visible: boolean };

/**
 * Everything the Retreats page shows, plus the upcoming dates used across the site (home, Ella,
 * contact, booking). Read from Supabase on every visit so CMS edits show straight away.
 * `cache` shares one read between the parts of a page.
 */
export const getRetreatContent = cache(async (): Promise<RetreatContent> => {
  await connection(); // never prerender: always the current content
  const today = todayInSriLanka(new Date());
  if (!cmsEnabled) return retreatFallback(today);
  try {
    return await loadFromSupabase(today);
  } catch (error) {
    console.error("[cms] Retreats content could not be loaded from Supabase; using data/*.ts", error);
    return retreatFallback(today);
  }
});

async function loadFromSupabase(today: string): Promise<RetreatContent> {
  const db = publicClient();
  const [settings, sections, programs, dates, itinerary, lists, photos, faqs, booked] = await Promise.all([
    db.from("retreat_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("page_sections").select("*").eq("page", "retreats"),
    db.from("retreat_programs").select("*").eq("published", true).order("sort"),
    db.from("retreat_dates").select("*").eq("published", true).gte("end_date", today).order("start_date"),
    db.from("retreat_itinerary").select("*").eq("published", true).order("sort"),
    db.from("list_items").select("*").eq("page", "retreats").eq("published", true).order("sort"),
    db.from("page_photos").select("*").eq("page", "retreats").eq("published", true).order("sort"),
    db.from("faqs").select("question, answer").eq("page", "retreats").eq("published", true).order("sort"),
    getBookedPlaces(),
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
    price: p.price_usd,
    currency: asCurrency(p.currency),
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
    // Maximum participants: the date's, else the retreat type's; places booked on the site count against it.
    // A "Spots left" typed in the CMS still applies when it is lower.
    const maxParticipants = d.max_participants ?? p.groupSizeMax ?? null;
    const bookedPlaces = bookedOn(booked, `retreat:${d.id}`, d.start_date);
    const left = maxParticipants != null ? Math.max(0, maxParticipants - bookedPlaces) : null;
    const spotsLeft = left != null && d.spots_left != null ? Math.min(left, d.spots_left) : (left ?? d.spots_left);
    const perBooking = d.max_guests ?? (d.spots_left != null && d.spots_left > 0 ? Math.min(d.spots_left, p.maxGuests) : p.maxGuests);
    const maxGuests = spotsLeft != null && spotsLeft > 0 ? Math.min(perBooking, spotsLeft) : perBooking;
    return [
      {
        id: d.id,
        programId: p.id,
        name: p.name,
        start: d.start_date,
        end: d.end_date,
        location: d.location || p.location,
        // The date's own price comes in its own currency (else the type's); no own price: the type's price and currency.
        price: d.price_usd ?? p.price,
        currency: d.price_usd != null ? asCurrency(d.currency ?? p.currency) : p.currency,
        priceNote: d.price_note || p.priceNote,
        status: (spotsLeft === 0 ? "full" : d.status) as RetreatStatus,
        spotsLeft: spotsLeft ?? undefined,
        offer: d.offer || p.offer || undefined,
        guide: d.guide || p.guide || undefined,
        summary: d.summary || p.summary || undefined,
        maxGuests,
        nights: p.nights,
        groupSizeMax: p.groupSizeMax,
        maxParticipants,
        booked: bookedPlaces,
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

const asCurrency = (v: string | null | undefined): Currency => (v === "LKR" ? "LKR" : "USD");

/**
 * Lowest price across upcoming dates, or across retreat types when no dates are set.
 * Prices in USD and LKR aren't compared: with both, the lowest USD price is used.
 */
export function fromPrice(c: RetreatContent): { price: number; currency: Currency } | null {
  const all = c.dates.length ? c.dates : c.programs;
  const currency: Currency = all.some((r) => r.currency === "USD") ? "USD" : "LKR";
  const prices = all.filter((r) => r.currency === currency).map((r) => r.price);
  return prices.length ? { price: Math.min(...prices), currency } : null;
}
