import { reviews } from "@/data/reviews";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Star } from "@/components/ui/Icons";

/** Hidden until real reviews are added to data/reviews.ts. */
export function GuestVoices() {
  if (reviews.length === 0) return null;

  return (
    <section aria-labelledby="voices-title" className="bg-stone/60 py-20 sm:py-28">
      <Container>
        <SectionHeading id="voices-title" eyebrow="Guest voices" title="In their own words" align="center" />
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <li key={r.name + r.quote.slice(0, 12)} className="reveal flex flex-col rounded-2xl bg-white p-7 ring-1 ring-forest/5">
              <div className="flex gap-0.5 text-clay" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 font-serif text-xl leading-snug text-forest"><p className="line-clamp-6">“{r.quote}”</p></blockquote>
              <p className="mt-6 text-sm text-muted">
                <span className="font-medium text-ink">{r.name}</span>
                {r.country && `, ${r.country}`} ·{" "}
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {r.source}
                  </a>
                ) : (
                  r.source
                )}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
