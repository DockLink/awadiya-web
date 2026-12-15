import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import ellaImg from "@/public/images/home/card-ella.jpg";
import retreatImg from "@/public/images/home/card-retreat.jpg";
import { site } from "@/data/site";
import { formatLkr, formatUsd } from "@/lib/format";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, MapPin } from "@/components/ui/Icons";

type Card = {
  name: string;
  place: string;
  text: string;
  tags: string;
  price: string;
  priceNote: string;
  href: string;
  cta: string;
  img: StaticImageData;
  alt: string;
};

const cards: Card[] = [
  {
    name: "1 World Yoga",
    place: "Ella",
    text: "Daily yoga classes, sound journeys and wellness in an open-air shala among Ella's hills and tea gardens. For beginners and experienced practitioners.",
    tags: "Daily classes · Sound journeys · Wellness",
    price: formatLkr(site.prices.ellaDropInLkr),
    priceNote: "per class",
    href: "/ella-yoga-classes",
    cta: "See classes and times",
    img: ellaImg,
    alt: "The open-air shala at 1 World Yoga, Ella, with mats laid out on the wooden floor and jungle all around",
  },
  {
    name: "Avadiya Spiritual Retreat",
    place: "Maligawila",
    text: "Off-grid, unplugged retreats in a jungle sanctuary where only nature sets the time and pace: yoga, meditation, barefoot walks and Ayurvedic gardens.",
    tags: "Retreats · Digital detox · Karma yoga",
    price: formatUsd(site.prices.retreatFromUsd),
    priceNote: "all inclusive",
    href: "/retreats",
    cta: "Explore the retreat",
    img: retreatImg,
    alt: "A thatched hut among palm trees in the sunlit grounds of the Avadiya retreat",
  },
];

export function Destinations() {
  return (
    <section aria-labelledby="destinations-title" className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          id="destinations-title"
          eyebrow="Two destinations"
          title="One vision, two places to practice"
          intro="Avadiya means “awakening”. Join a daily class in Ella, or slow right down at our retreat in the jungle of the deep south."
        />
        <div className="mt-12 grid gap-8 md:grid-cols-2 md:gap-10">
          {cards.map((c) => (
            <article key={c.href} className="reveal group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-forest/5 transition-shadow hover:shadow-xl">
              <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[5/4]">
                <Image
                  src={c.img}
                  alt={c.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover object-[50%_25%] transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-sand/95 px-3 py-1.5 text-xs font-medium text-forest">
                  <MapPin className="size-3.5" /> {c.place}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <h3 className="text-3xl">{c.name}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-moss">{c.tags}</p>
                <p className="mt-4 leading-relaxed text-muted">{c.text}</p>
                <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-forest/10 pt-6">
                  <p>
                    <span className="text-sm text-muted">From </span>
                    <span className="font-sans text-xl font-semibold text-forest">{c.price}</span>
                    <span className="text-sm text-muted"> {c.priceNote}</span>
                  </p>
                  <Link
                    href={c.href}
                    className="inline-flex items-center gap-2 font-medium text-clay after:absolute after:inset-0 hover:text-clay-dark"
                  >
                    {c.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
