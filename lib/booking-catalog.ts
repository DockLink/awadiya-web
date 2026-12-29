import { getEllaContent } from "@/lib/cms/ella";
import { getRetreatContent } from "@/lib/cms/retreats";
import { dayCount, formatDateRange, todayInSriLanka } from "@/lib/format";
import { formatTimeRange, weekdayOf } from "@/lib/class-time";
import type { Bookable } from "@/lib/booking";
import { bookedByDay, getBookedPlaces } from "@/lib/availability";
import shalaView from "@/public/images/ella/shala-view.jpg";
import shalaMats from "@/public/images/ella/shala-mats.jpg";

const monthLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** Upcoming retreats as booking cards. Dates, prices and card photos come from the CMS (lib/cms/retreats.ts). */
export async function getRetreatBookables(limit = 20): Promise<Bookable[]> {
  const { dates, cardPhotos } = await getRetreatContent();
  const images = cardPhotos.map((p) => ({ src: p.src, alt: p.alt }));
  return dates.slice(0, limit).map((r) => {
    const days = dayCount(r.start, r.end);
    return {
      id: `retreat:${r.id}`,
      kind: "retreat",
      title: r.name,
      when: formatDateRange(r.start, r.end),
      group: monthLabel(r.start),
      guide: r.guide,
      summary: r.summary ?? "Daily yoga, meditation, river and jungle in our off-grid sanctuary.",
      meta: `${days} days · ${r.location}`,
      images: images.length ? images : [{ src: shalaView, alt: "The open-air shala" }],
      price: r.price,
      currency: r.currency,
      unit: "per person",
      priceNote: r.priceNote,
      status: r.status,
      spotsLeft: r.spotsLeft,
      capacity: r.maxParticipants ?? undefined,
      offer: r.offer,
      maxGuests: r.maxGuests ?? r.spotsLeft ?? 8,
      dates: { mode: "fixed", start: r.start, end: r.end },
    };
  });
}

/**
 * Ella drop-in classes: one per weekly timetable class whose class type can be booked online.
 * Guests choose a day it runs; content from the CMS (lib/cms/ella.ts).
 */
export async function getClassBookables(): Promise<Bookable[]> {
  const [{ sessions, styles, settings, closures }, booked] = await Promise.all([getEllaContent(), getBookedPlaces()]);
  const closed = closures.map((c) => c.date);
  const styleBy = new Map(styles.map((s) => [s.name, s]));
  return sessions
    .filter((c) => c.bookable)
    .map((c) => {
      const style = styleBy.get(c.style);
      return {
        id: `class:${c.id}`,
        kind: "class",
        title: c.name,
        when: formatTimeRange(c.time, c.durationMin),
        group: "Ella classes",
        guide: c.teacher ?? settings.guideText,
        summary: style?.description ?? "",
        meta: [`${c.durationMin} min`, c.level, c.teacher && `with ${c.teacher}`].filter(Boolean).join(" · "),
        level: c.level,
        images: [
          ...(style?.image ? [{ src: style.image, alt: style.imageAlt || c.name }] : []),
          { src: shalaView, alt: "The thatched shala opening onto green hills" },
          { src: shalaMats, alt: "Mats laid out in the open-air shala" },
        ],
        price: settings.dropInPriceLkr,
        currency: "LKR",
        unit: "per class",
        priceNote: "mats and props included",
        status: "open",
        maxGuests: settings.maxGuests,
        dates: {
          mode: "weekly",
          days: c.days,
          time: c.time,
          durationMin: c.durationMin,
          daysAhead: settings.bookingDaysAhead,
          closed,
          capacity: settings.classCapacity,
          booked: bookedByDay(booked, `class:${c.id}`),
        },
      } satisfies Bookable;
    });
}

/** Whole days from `from` to `to` (YYYY-MM-DD). */
const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/**
 * Special classes (one-off classes on a set date, "Special classes" on the Ella page), booked
 * like the timetable classes but only on their own date. Cancelled ones can't be booked.
 */
export async function getSpecialClassBookables(): Promise<Bookable[]> {
  const [{ events, settings, styles }, booked] = await Promise.all([getEllaContent(), getBookedPlaces()]);
  const today = todayInSriLanka(new Date());
  const styleBy = new Map(styles.map((s) => [s.name, s]));
  return events
    .filter((e) => e.status !== "cancelled" && e.date >= today)
    .map((e) => {
      const style = e.style ? styleBy.get(e.style) : undefined;
      const id = `event:${e.id}`;
      return {
        id,
        kind: "class",
        title: e.title,
        when: formatTimeRange(e.time, e.durationMin),
        group: "Special classes",
        guide: e.teacher ?? settings.guideText,
        summary: e.description || style?.description || "",
        meta: ["Special class", `${e.durationMin} min`, e.style, e.teacher && `with ${e.teacher}`].filter(Boolean).join(" · "),
        images: [
          ...(e.image ? [{ src: e.image, alt: e.imageAlt || e.title }] : []),
          ...(style?.image ? [{ src: style.image, alt: style.imageAlt || e.title }] : []),
          { src: shalaView, alt: "The thatched shala opening onto green hills" },
        ],
        price: e.priceLkr ?? settings.dropInPriceLkr,
        currency: "LKR",
        unit: "per class",
        priceNote: "mats and props included",
        status: e.status === "full" ? "full" : e.status === "few" ? "few" : "open",
        maxGuests: settings.maxGuests,
        dates: {
          mode: "weekly",
          days: [weekdayOf(e.date)],
          on: e.date,
          time: e.time,
          durationMin: e.durationMin,
          daysAhead: Math.max(0, daysBetween(today, e.date)),
          capacity: settings.classCapacity,
          booked: bookedByDay(booked, id),
        },
      } satisfies Bookable;
    });
}

export async function getAllBookables(): Promise<Bookable[]> {
  const [retreats, classes, specials] = await Promise.all([getRetreatBookables(), getClassBookables(), getSpecialClassBookables()]);
  return [...retreats, ...classes, ...specials];
}
