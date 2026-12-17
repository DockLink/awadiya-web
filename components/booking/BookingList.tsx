import { JsonLd } from "@/components/ui/JsonLd";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { BookingCards } from "@/components/booking/BookingCards";
import { getClassBookables, getRetreatBookables } from "@/lib/booking-catalog";
import { getUpcomingRetreats } from "@/lib/retreats";
import { retreatEventsJsonLd } from "@/lib/jsonld";
import { waLink } from "@/lib/whatsapp";

/**
 * Booking section: cards with "Choose dates", in the style of a retreat listing.
 * kind="retreat" lists upcoming retreats; kind="class" lists Ella classes. Both come from the CMS.
 */
export async function BookingList({
  kind,
  id = "book",
  eyebrow,
  title,
  intro,
  className = "",
  flushTop = false,
}: {
  kind: "retreat" | "class";
  id?: string;
  eyebrow: string;
  title: string;
  intro?: string;
  className?: string;
  /** Drop the top padding when this follows a section with the same background. */
  flushTop?: boolean;
}) {
  const items = kind === "retreat" ? await getRetreatBookables() : await getClassBookables();

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-32 ${flushTop ? "pb-20 sm:pb-28" : "py-20 sm:py-28"} ${className}`}>
      <Container>
        <SectionHeading id={`${id}-title`} eyebrow={eyebrow} title={title} intro={intro} />
        <div className="mt-12">
          {items.length > 0 ? (
            <BookingCards items={items} />
          ) : (
            <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-forest/5 sm:p-12">
              <p className="font-serif text-3xl text-forest">New dates coming soon</p>
              <p className="mx-auto mt-3 max-w-md text-muted">Send us a message and you&rsquo;ll be the first to hear when the next retreat opens.</p>
              <Button href={waLink("Hi, please let me know when the next Avadiya retreat dates are announced.")} variant="whatsapp" className="mt-6">
                <WhatsAppIcon /> Tell me the next dates
              </Button>
            </div>
          )}
        </div>
        {kind === "retreat" && items.length > 0 && <JsonLd data={retreatEventsJsonLd(await getUpcomingRetreats(20))} />}
      </Container>
    </section>
  );
}
