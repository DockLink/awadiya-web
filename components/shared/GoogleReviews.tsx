import { googleReviewsUrl, reviewsFor, type Listing } from "@/data/reviews";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ArrowRight, Star } from "@/components/ui/Icons";

/** Real Google reviews for one listing, with a link out to all of them on Google. */
export function GoogleReviews({ listing, title, className = "" }: { listing: Listing; title: string; className?: string }) {
  const items = reviewsFor(listing).slice(0, 4);
  const cols = items.length >= 4 ? "md:grid-cols-2 lg:grid-cols-4" : items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2";

  return (
    <section id="reviews" aria-labelledby={`reviews-${listing}`} className={`scroll-mt-24 bg-stone/60 py-16 sm:py-20 ${className}`}>
      <Container>
        <SectionHeading id={`reviews-${listing}`} eyebrow="Google reviews" title={title} align="center" />

        {items.length > 0 && (
          <ul className={`mt-10 grid gap-5 ${cols}`}>
            {items.map((r) => {
              const stars = r.rating ?? 5;
              return (
                <li key={r.name + r.quote.slice(0, 16)} className="reveal flex flex-col gap-0 rounded-2xl bg-white p-6 ring-1 ring-forest/5">
                  <div className="flex gap-0.5 text-clay" role="img" aria-label={`${stars} out of 5 stars`}>
                    {Array.from({ length: stars }, (_, i) => (
                      <Star key={i} />
                    ))}
                  </div>
                  <blockquote className="mt-4 line-clamp-[9] whitespace-pre-line text-[0.95rem] leading-relaxed text-ink/85">
                    {r.quote}
                  </blockquote>
                  {r.href && (
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mb-5 mt-3 self-start text-sm font-medium text-clay underline-offset-4 hover:underline"
                    >
                      Read on Google
                    </a>
                  )}
                  <p className="mt-auto border-t border-forest/10 pt-4 text-sm text-muted">
                    <span className="block font-medium text-forest">{r.name}</span>
                    <span className="text-xs">{r.source} review</span>
                  </p>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-10 flex justify-center">
          <Button href={googleReviewsUrl[listing]} variant="outline" target="_blank" rel="noopener noreferrer">
            See all Google reviews <ArrowRight />
          </Button>
        </div>
      </Container>
    </section>
  );
}
