import type { FaqItem } from "@/data/faq";
import { faqJsonLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/ui/JsonLd";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Plus } from "@/components/ui/Icons";

/** Accordion FAQ section with FAQPage structured data. */
export function FaqList({
  items,
  id = "faq",
  eyebrow = "Before you book",
  title = "Questions guests ask us",
  intro = "Something else on your mind? Send us a message, we're happy to help.",
  className = "bg-stone/60",
}: {
  items: FaqItem[];
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-32 py-20 sm:py-28 ${className}`}>
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading id={`${id}-title`} eyebrow={eyebrow} title={title} intro={intro} />
        <div className="divide-y divide-forest/15 border-y border-forest/15">
          {items.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium text-forest [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="size-5 shrink-0 text-clay transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="-mt-1 pb-6 pr-10 leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
      <JsonLd data={faqJsonLd(items)} />
    </section>
  );
}
