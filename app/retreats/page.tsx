import type { Metadata } from "next";
import Link from "next/link";
import hero from "@/public/images/retreats/hero.jpg";
import { retreatFaq } from "@/data/faq";
import { nights } from "@/data/retreat";
import { getUpcomingRetreats } from "@/lib/retreats";
import { formatDateRange, formatUsd } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { ArrowRight, WhatsAppIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/shared/PageHero";
import { SectionNav } from "@/components/shared/SectionNav";
import { FaqList } from "@/components/shared/FaqList";
import { GoogleReviews } from "@/components/shared/GoogleReviews";
import { BookingList } from "@/components/booking/BookingList";
import { BookingBand } from "@/components/BookingBand";
import { askMessage, Food, GettingThere, Included, Itinerary, RavanaFalls, RetreatDay, Rituals, WhereYouStay, WhoItsFor } from "@/components/retreats/Sections";

export const metadata: Metadata = {
  title: { absolute: "4-Day Off-Grid Yoga Retreat in Sri Lanka | Avadiya, Maligawila" },
  description:
    "Unplugged 4-day jungle retreat: daily yoga, pranayama, meditation, river time, jungle walks and Ayurvedic gardens. USD 250 all inclusive. Small groups.",
  alternates: { canonical: "/retreats" },
  openGraph: {
    title: "4-Day Off-Grid Yoga Retreat in Sri Lanka | Avadiya",
    images: [{ url: "/images/retreats/og-retreats.jpg", width: 1200, height: 630, alt: "Guests resting among the roots of a giant tree at Avadiya" }],
  },
};

const nav = [
  { id: "dates", label: "Dates" },
  { id: "included", label: "Included" },
  { id: "day", label: "A day" },
  { id: "stay", label: "Stay" },
  { id: "food", label: "Food" },
  { id: "getting-there", label: "Getting there" },
  { id: "faq", label: "FAQ" },
];

async function NextRetreatCard() {
  const [next] = await getUpcomingRetreats(1);
  if (!next) return null;
  return (
    <Link href="#dates" className="group hidden w-72 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition-colors hover:bg-white/15 lg:block">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-white/70">Next retreat</p>
      <p className="mt-2 font-serif text-3xl leading-tight">{formatDateRange(next.start, next.end)}</p>
      <p className="mt-1 text-sm text-white/80">
        4 days{nights ? ` · ${nights} nights` : ""} · {formatUsd(next.priceUsd)} {next.priceNote}
      </p>
      <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#f3e3c8]">
        Reserve your place <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </p>
    </Link>
  );
}

export default function Page() {
  return (
    <>
      <PageHero
        image={hero}
        alt="Two guests resting among the roots of a giant tree at the Avadiya retreat"
        eyebrow="Avadiya Spiritual Retreat · Maligawila"
        title={
          <>
            Four days <em className="font-normal italic text-[#f3e3c8]">off the grid</em>
          </>
        }
        intro="Gift yourself the gift of presence. Yoga, meditation, river and jungle in an off-grid sanctuary in Sri Lanka's deep south."
        actions={
          <>
            <Button href="#dates">See dates</Button>
            <Button href={waLink(askMessage)} variant="outline-light" className="backdrop-blur-sm">
              <WhatsAppIcon /> Ask a question
            </Button>
          </>
        }
        aside={<NextRetreatCard />}
        position="50% 55%"
      />
      <GoogleReviews listing="retreat" title="What our guests say" />
      <SectionNav items={nav} label="On this page" />
      <WhoItsFor />
      <BookingList
        kind="retreat"
        id="dates"
        eyebrow="Dates & prices"
        title="Choose your dates"
        intro="All inclusive, small groups. Pick your dates and how many of you are coming. Nothing is paid until we confirm your place."
        className="bg-stone/60"
      />
      <Included />
      <RetreatDay />
      <Itinerary />
      <WhereYouStay />
      <Food />
      <Rituals />
      <GettingThere />
      <RavanaFalls />
      <FaqList items={retreatFaq} title="Retreat questions" />
      <BookingBand title="Ready to unplug?" message="Hi, I'm interested in the Avadiya retreat on " />
    </>
  );
}
