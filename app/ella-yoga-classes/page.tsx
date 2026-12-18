import type { Metadata } from "next";
import { site } from "@/data/site";
import { formatLkr } from "@/lib/format";
import { startTimes } from "@/lib/class-time";
import { waLink } from "@/lib/whatsapp";
import { getEllaContent } from "@/lib/cms/ella";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/shared/PageHero";
import { SectionNav } from "@/components/shared/SectionNav";
import { FaqList } from "@/components/shared/FaqList";
import { GoogleReviews } from "@/components/shared/GoogleReviews";
import { BookingBand } from "@/components/BookingBand";
import { BookingList } from "@/components/booking/BookingList";
import {
  ClassStyles,
  FindUs,
  HowToJoin,
  Prices,
  QuickFacts,
  RetreatCrossSell,
  Schedule,
  SpecialClasses,
  Teachers,
  TheShala,
} from "@/components/ella/Sections";
import heroFallback from "@/public/images/ella/hero.jpg";

/** Page content is edited in /admin/ella and stored in Supabase (see lib/cms/ella.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getEllaContent();
  return {
    title: { absolute: settings.seoTitle },
    description: settings.seoDescription,
    alternates: { canonical: "/ella-yoga-classes" },
    openGraph: {
      title: settings.seoTitle,
      images: [{ url: "/images/ella/og-ella.jpg", width: 1200, height: 630, alt: "A yoga class in the open-air shala at 1 World Yoga, Ella" }],
    },
  };
}

export default async function Page() {
  const content = await getEllaContent();
  const { sections: s, settings } = content;
  const hero = s.hero;
  const times = startTimes(content.sessions);

  const nav = [
    { id: "schedule", label: "Timetable", show: s.schedule.visible && content.sessions.length > 0 },
    { id: "book", label: "Book", show: s.book.visible },
    { id: "special", label: "Special classes", show: s.events.visible && content.events.length > 0 },
    { id: "styles", label: "Classes", show: s.styles.visible && content.styles.length > 0 },
    { id: "prices", label: "Prices", show: s.prices.visible && content.prices.length > 0 },
    { id: "teachers", label: "Teachers", show: s.teachers.visible && content.teachers.length > 0 },
    { id: "shala", label: "The shala", show: s.shala.visible },
    { id: "find-us", label: "Find us", show: s.find.visible },
    { id: "faq", label: "FAQ", show: s.faq.visible && content.faqs.length > 0 },
  ].filter((n) => n.show);

  return (
    <>
      <PageHero
        image={hero.image?.src ?? heroFallback}
        alt={hero.image?.alt ?? "A yoga class in the open-air shala at 1 World Yoga, Ella"}
        eyebrow={hero.eyebrow}
        title={hero.title}
        intro={hero.intro || undefined}
        actions={
          <>
            <Button href="#book">Book a class</Button>
            {times.length > 0 && s.schedule.visible && (
              <Button href="#schedule" variant="outline-light" className="backdrop-blur-sm">
                See the timetable
              </Button>
            )}
            <Button href={waLink(hero.message || "Hi, I'd like to join a class on ")} variant="outline-light" className="backdrop-blur-sm">
              <WhatsAppIcon /> Message us
            </Button>
          </>
        }
        aside={
          <div className="hidden w-72 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:block">
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-white/70">{times.length ? "Classes every day" : "Open daily"}</p>
            <p className="mt-2 font-serif text-3xl leading-tight">{times.length ? times.join(" · ") : settings.openHours}</p>
            <p className="mt-1 text-sm text-white/80">{settings.addressLine}</p>
            <p className="mt-4 border-t border-white/15 pt-4 text-sm text-white/85">
              Drop-in <span className="font-sans text-xl font-semibold text-white">{formatLkr(settings.dropInPriceLkr)}</span>
            </p>
          </div>
        }
        position={hero.image?.position || "50% 45%"}
      />
      {s.reviews.visible && <GoogleReviews listing="ella" title={s.reviews.title} />}
      <QuickFacts content={content} />
      <SectionNav items={nav} label="On this page" />
      {/* The timetable first, so guests see the week; then one booking card per class time. */}
      <Schedule content={content} />
      {s.book.visible && <BookingList kind="class" id="book" flushTop eyebrow={s.book.eyebrow} title={s.book.title} intro={s.book.intro || undefined} />}
      <SpecialClasses content={content} />
      <ClassStyles content={content} />
      <Prices content={content} />
      <HowToJoin content={content} />
      <Teachers content={content} />
      <TheShala content={content} />
      <FindUs content={content} locationName={site.locations.ella.name} />
      {s.faq.visible && content.faqs.length > 0 && (
        <FaqList items={content.faqs} eyebrow={s.faq.eyebrow || undefined} title={s.faq.title} intro={s.faq.intro || undefined} />
      )}
      <div className="pt-20 sm:pt-24">
        <RetreatCrossSell content={content} />
      </div>
      <BookingBand title={s.band.title} message={s.band.message || "Hi, I'd like to join a class on "} />
    </>
  );
}
