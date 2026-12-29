import type { Metadata } from "next";
import Link from "next/link";
import { dayCount, formatDateRange, formatPrice } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { fromPrice, getRetreatContent } from "@/lib/cms/retreats";
import type { RetreatContent } from "@/lib/cms/retreat-types";
import { Button } from "@/components/ui/Button";
import { ArrowRight, WhatsAppIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/shared/PageHero";
import { SectionNav } from "@/components/shared/SectionNav";
import { FaqList } from "@/components/shared/FaqList";
import { GoogleReviews } from "@/components/shared/GoogleReviews";
import { BookingList } from "@/components/booking/BookingList";
import { BookingBand } from "@/components/BookingBand";
import {
  askMessage,
  Booking,
  BookingTerms,
  Food,
  GettingThere,
  Included,
  Itinerary,
  RavanaFalls,
  RetreatDay,
  Rituals,
  WhereYouStay,
  WhoItsFor,
} from "@/components/retreats/Sections";
import heroFallback from "@/public/images/retreats/hero.jpg";

/** Page content is edited in /admin/retreats and stored in Supabase (see lib/cms/retreats.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getRetreatContent();
  return {
    title: { absolute: settings.seoTitle },
    description: settings.seoDescription,
    alternates: { canonical: "/retreats" },
    openGraph: {
      title: settings.seoTitle,
      images: [{ url: "/images/retreats/og-retreats.jpg", width: 1200, height: 630, alt: "Guests resting among the roots of a giant tree at Avadiya" }],
    },
  };
}

function NextRetreatCard({ content }: { content: RetreatContent }) {
  const next = content.dates[0];
  if (!next) return null;
  const days = dayCount(next.start, next.end);
  return (
    <Link href="#dates" className="group hidden w-72 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition-colors hover:bg-white/15 lg:block">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-white/70">Next retreat</p>
      <p className="mt-2 font-serif text-3xl leading-tight">{formatDateRange(next.start, next.end)}</p>
      <p className="mt-1 text-sm text-white/80">
        {days} days{next.nights ? ` · ${next.nights} nights` : ""} · {formatPrice(next.price, next.currency)} {next.priceNote}
      </p>
      <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#f3e3c8]">
        Reserve your place <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </p>
    </Link>
  );
}

export default async function Page() {
  const content = await getRetreatContent();
  const { sections: s } = content;
  const hero = s.hero;
  const st = content.settings;

  const nav = [
    { id: "dates", label: "Dates", show: s.dates.visible },
    { id: "included", label: "Included", show: s.included.visible && st.included.length > 0 },
    { id: "day", label: "A day", show: s.day.visible && content.dayRhythm.length > 0 },
    { id: "stay", label: "Stay", show: s.stay.visible },
    { id: "food", label: "Food", show: s.food.visible },
    { id: "getting-there", label: "Getting there", show: s.getting.visible },
    { id: "faq", label: "FAQ", show: s.faq.visible && content.faqs.length > 0 },
  ].filter((n) => n.show);

  return (
    <>
      <PageHero
        image={hero.image?.src ?? heroFallback}
        alt={hero.image?.alt ?? "Guests resting among the roots of a giant tree at the Avadiya retreat"}
        eyebrow={hero.eyebrow}
        title={hero.title}
        intro={hero.intro || undefined}
        actions={
          <>
            <Button href="#dates">See dates</Button>
            <Button href={waLink(hero.message || askMessage)} variant="outline-light" className="backdrop-blur-sm">
              <WhatsAppIcon /> Ask a question
            </Button>
          </>
        }
        aside={<NextRetreatCard content={content} />}
        position={hero.image?.position || "50% 55%"}
      />
      {s.reviews.visible && <GoogleReviews listing="retreat" title={s.reviews.title} />}
      <SectionNav items={nav} label="On this page" />
      <WhoItsFor content={content} />
      {s.dates.visible && (
        <BookingList kind="retreat" id="dates" eyebrow={s.dates.eyebrow} title={s.dates.title} intro={s.dates.intro || undefined} className="bg-stone/60" />
      )}
      <BookingTerms content={content} />
      <Included content={content} from={fromPrice(content)} />
      <RetreatDay content={content} />
      <Itinerary content={content} />
      <WhereYouStay content={content} />
      <Food content={content} />
      <Rituals content={content} />
      <GettingThere content={content} />
      <Booking content={content} />
      <RavanaFalls content={content} />
      {s.faq.visible && content.faqs.length > 0 && (
        <FaqList items={content.faqs} eyebrow={s.faq.eyebrow || undefined} title={s.faq.title} intro={s.faq.intro || undefined} />
      )}
      <BookingBand title={s.band.title} message={s.band.message || "Hi, I'm interested in the Avadiya retreat on "} />
    </>
  );
}
