import { getEllaContent } from "@/lib/cms/ella";
import { getRetreatContent } from "@/lib/cms/retreats";
import { dayCount, formatDateRange } from "@/lib/format";
import type { Bookable } from "@/lib/booking";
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
      price: r.priceUsd,
      currency: "USD",
      unit: "per person",
      priceNote: r.priceNote,
      status: r.status,
      spotsLeft: r.spotsLeft,
      offer: r.offer,
      maxGuests: r.maxGuests ?? r.spotsLeft ?? 8,
      dates: { mode: "fixed", start: r.start, end: r.end },
    };
  });
}

/** Ella drop-in classes, one card per bookable style. Content from the CMS (lib/cms/ella.ts). */
export async function getClassBookables(): Promise<Bookable[]> {
  const { styles, settings, closures } = await getEllaContent();
  const closed = closures.map((c) => c.date);
  return styles
    .filter((s) => s.bookable)
    .map((s) => ({
      id: `class:${s.slug}`,
      kind: "class",
      title: /^sound/i.test(s.name) ? "Sound journey" : /yoga$/i.test(s.name) ? s.name : `${s.name} yoga`,
      when: `Every day · ${settings.openHours}`,
      group: "Ella classes",
      guide: settings.guideText,
      summary: s.description,
      meta: `Drop-in · All levels · ${settings.addressLine}`,
      images: [
        ...(s.image ? [{ src: s.image, alt: s.imageAlt || s.name }] : []),
        { src: shalaView, alt: "The thatched shala opening onto green hills" },
        { src: shalaMats, alt: "Mats laid out in the open-air shala" },
      ],
      price: settings.dropInPriceLkr,
      currency: "LKR",
      unit: "per class",
      priceNote: "mats and props included",
      status: "open",
      maxGuests: settings.maxGuests,
      dates: { mode: "pick", daysAhead: settings.bookingDaysAhead, closed },
    }));
}

export async function getAllBookables(): Promise<Bookable[]> {
  return [...(await getRetreatBookables()), ...(await getClassBookables())];
}
