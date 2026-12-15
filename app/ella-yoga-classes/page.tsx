import type { Metadata } from "next";
import hero from "@/public/images/ella/hero.jpg";
import { site } from "@/data/site";
import { ellaFaq } from "@/data/faq";
import { formatLkr } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/shared/PageHero";
import { SectionNav } from "@/components/shared/SectionNav";
import { FaqList } from "@/components/shared/FaqList";
import { BookingBand } from "@/components/BookingBand";
import { BookingList } from "@/components/booking/BookingList";
import { waLink } from "@/lib/whatsapp";
import { ClassStyles, FindUs, QuickFacts, RetreatCrossSell, Teachers, TheShala } from "@/components/ella/Sections";

export const metadata: Metadata = {
  title: { absolute: "Yoga Classes in Ella, Sri Lanka | 1 World Yoga" },
  description: `Daily Hatha, Vinyasa, Yin & Sivananda yoga in an open-air shala on Wellawaya Road, Ella. All levels, mats provided. Drop-in ${formatLkr(site.prices.ellaDropInLkr)}.`,
  alternates: { canonical: "/ella-yoga-classes" },
  openGraph: {
    title: "Yoga Classes in Ella, Sri Lanka | 1 World Yoga",
    images: [{ url: "/images/ella/og-ella.jpg", width: 1200, height: 630, alt: "A yoga class in the open-air shala at 1 World Yoga, Ella" }],
  },
};

const nav = [
  { id: "book", label: "Book" },
  { id: "styles", label: "Classes" },
  { id: "teachers", label: "Teachers" },
  { id: "shala", label: "The shala" },
  { id: "find-us", label: "Find us" },
  { id: "faq", label: "FAQ" },
];

export default function Page() {
  return (
    <>
      <PageHero
        image={hero}
        alt="A full yoga class in the open-air shala at 1 World Yoga, surrounded by jungle"
        eyebrow="1 World Yoga · Ella"
        title="Daily yoga in Ella"
        intro="Hatha, Vinyasa, Yin & Sivananda in an open-air shala among the hills and tea gardens."
        actions={
          <>
            <Button href="#book">Book a class</Button>
            <Button href={waLink("Hi, I'd like to join a class on ")} variant="outline-light" className="backdrop-blur-sm">
              <WhatsAppIcon /> Message us
            </Button>
          </>
        }
        aside={
          <div className="hidden w-72 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:block">
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-white/70">Open daily</p>
            <p className="mt-2 font-serif text-3xl leading-tight">9:00 am – 8:00 pm</p>
            <p className="mt-1 text-sm text-white/80">Wellawaya Road, Ella</p>
            <p className="mt-4 border-t border-white/15 pt-4 text-sm text-white/85">
              Drop-in <span className="font-sans text-xl font-semibold text-white">{formatLkr(site.prices.ellaDropInLkr)}</span>
            </p>
          </div>
        }
        position="50% 45%"
      />
      <QuickFacts />
      <SectionNav items={nav} label="On this page" />
      <BookingList
        kind="class"
        id="book"
        eyebrow="Book a class"
        title="Choose your class and day"
        intro="Every class is a drop-in, all levels welcome. Pick a style and a day, and we'll confirm the class times with you."
      />
      <ClassStyles />
      <Teachers />
      <TheShala />
      <FindUs />
      <FaqList items={ellaFaq} title="Class questions" intro="Anything else? Send us a message on WhatsApp, we're happy to help." />
      <div className="pt-20 sm:pt-24">
        <RetreatCrossSell />
      </div>
      <BookingBand title="See you on the mat" message="Hi, I'd like to join a class on " />
    </>
  );
}
