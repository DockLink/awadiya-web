import { getUpcomingRetreats } from "@/lib/retreats";
import { dayCount, formatDateRange, formatPrice } from "@/lib/format";
import { retreatEventsJsonLd } from "@/lib/jsonld";
import { waLink } from "@/lib/whatsapp";
import type { RetreatStatus } from "@/data/retreats";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { Container, SectionHeading } from "@/components/ui/Section";
import { MapPin, WhatsAppIcon } from "@/components/ui/Icons";

const statusLabel: Record<RetreatStatus, { text: string; cls: string }> = {
  open: { text: "Open", cls: "bg-moss/15 text-moss" },
  few: { text: "Few spots left", cls: "bg-clay/15 text-clay-dark" },
  full: { text: "Full", cls: "bg-ink/10 text-muted" },
};

export async function UpcomingRetreats({
  limit = 3,
  id = "upcoming",
  eyebrow = "Upcoming retreats",
  title = "Gift yourself the gift of presence",
  intro = "Small groups, all inclusive. Reserve your place with a WhatsApp message and we'll confirm the details with you.",
  className = "",
}: {
  limit?: number;
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
  className?: string;
} = {}) {
  const items = await getUpcomingRetreats(limit);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-32 py-20 sm:py-28 ${className}`}>
      <Container>
        <SectionHeading id={`${id}-title`} eyebrow={eyebrow} title={title} intro={intro} />

        {items.length > 0 ? (
          <>
            <ul className="mt-12 divide-y divide-forest/10 overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5">
              {items.map((r) => {
                const dates = formatDateRange(r.start, r.end);
                const status = statusLabel[r.status];
                const full = r.status === "full";
                return (
                  <li key={r.id} className="grid gap-5 p-6 sm:p-8 md:grid-cols-[1.3fr_1fr_auto] md:items-center md:gap-8">
                    <div>
                      <p className="font-serif text-3xl text-forest">{dates}</p>
                      <p className="mt-1 text-muted">
                        {r.name} · {dayCount(r.start, r.end)} days
                      </p>
                    </div>
                    <div className="space-y-1.5 text-sm">
                      <p className="inline-flex items-center gap-1.5 text-muted">
                        <MapPin /> {r.location}
                      </p>
                      <p>
                        <span className="font-sans text-xl font-semibold text-forest">{formatPrice(r.price, r.currency)}</span>{" "}
                        <span className="text-muted">{r.priceNote}</span>
                      </p>
                      <p className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.cls}`}>{status.text}</span>
                        {typeof r.spotsLeft === "number" && !full && (
                          <span className="text-xs text-muted">
                            {r.maxParticipants != null ? `${r.spotsLeft} of ${r.maxParticipants} places left` : `${r.spotsLeft} ${r.spotsLeft === 1 ? "spot" : "spots"} left`}
                          </span>
                        )}
                        {r.offer && !full && <span className="text-xs font-medium text-clay-dark">{r.offer}</span>}
                      </p>
                    </div>
                    {full ? (
                      <Button href={waLink(`Hi, the ${r.name} on ${dates} is full. Please let me know about the next dates.`)} variant="outline">
                        Join the waiting list
                      </Button>
                    ) : (
                      <Button href={waLink(`Hi, I'd like to reserve the ${r.name} on ${dates}. We are … people.`)} variant="whatsapp">
                        <WhatsAppIcon /> Reserve on WhatsApp
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
            <JsonLd data={retreatEventsJsonLd(items)} />
          </>
        ) : (
          <div className="mt-12 rounded-2xl bg-white p-8 text-center ring-1 ring-forest/5 sm:p-12">
            <p className="font-serif text-3xl text-forest">New dates coming soon</p>
            <p className="mx-auto mt-3 max-w-md text-muted">Send us a message and you&rsquo;ll be the first to hear when the next retreat opens.</p>
            <Button href={waLink("Hi, please let me know when the next Avadiya retreat dates are announced.")} variant="whatsapp" className="mt-6">
              <WhatsAppIcon /> Tell me the next dates
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
}
