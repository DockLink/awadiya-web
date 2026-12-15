import { site } from "@/data/site";
import { Container } from "@/components/ui/Section";
import { ArrowRight, Leaf, Star } from "@/components/ui/Icons";

const facts = [
  { title: "Open-air shala", text: "Among Ella's hills and tea gardens" },
  { title: "All levels welcome", text: "Hatha, Vinyasa, Yin & Sivananda" },
  { title: "Small groups", text: "Experienced, caring teachers" },
];

/**
 * Proof right under the hero. When verified ratings are available, replace the
 * facts with them, e.g. { title: "4.9 ★ Google", text: "120 reviews" }.
 */
export function TrustStrip() {
  return (
    <section aria-label="Why guests choose us" className="border-b border-forest/10 bg-stone">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-6 py-8 md:grid-cols-4 md:py-10">
        {facts.map((f) => (
          <div key={f.title} className="flex gap-3">
            <Leaf className="mt-0.5 size-5 shrink-0 text-moss" />
            <div>
              <p className="font-medium text-forest">{f.title}</p>
              <p className="text-sm text-muted">{f.text}</p>
            </div>
          </div>
        ))}
        <a
          href={site.googleReviews[0].href}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex gap-3"
        >
          <Star className="mt-0.5 size-5 shrink-0 text-clay" />
          <div>
            <p className="font-medium text-forest">Loved by our guests</p>
            <p className="inline-flex items-center gap-1 text-sm text-muted group-hover:text-forest">
              Read our Google reviews <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </p>
          </div>
        </a>
      </Container>
    </section>
  );
}
