import Image, { type StaticImageData } from "next/image";
import kirtan from "@/public/images/home/life-kirtan.jpg";
import tree from "@/public/images/home/life-tree.jpg";
import kitchen from "@/public/images/home/life-kitchen.jpg";
import mandala from "@/public/images/home/life-mandala.jpg";
import sound from "@/public/images/home/life-sound.jpg";
import river from "@/public/images/home/life-river.jpg";
import garden from "@/public/images/home/life-garden.jpg";
import { site } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Instagram } from "@/components/ui/Icons";

type Tile = { img: StaticImageData; alt: string; caption: string; cls: string; sizes: string };

// Bento layout: 4 columns on desktop, 2 on mobile.
const tiles: Tile[] = [
  { img: kirtan, alt: "Guests singing kirtan together by candlelight in the shala", caption: "Kirtan nights", cls: "col-span-2 row-span-2", sizes: "(min-width: 1024px) 50vw, 100vw" },
  { img: tree, alt: "A guest planting a young tree in the retreat garden", caption: "Karma yoga · tree planting", cls: "row-span-2", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { img: sound, alt: "A sound journey with singing bowls, guests resting on mats", caption: "Sound journeys", cls: "", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { img: mandala, alt: "A mandala of fresh flowers on the shala floor", caption: "Flower mandalas", cls: "", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { img: kitchen, alt: "Amma preparing coconut the traditional Sri Lankan way", caption: "Cooked by amma", cls: "row-span-2", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { img: river, alt: "A yogi in a handstand on the rocks of a jungle river", caption: "River practice", cls: "col-span-2 row-span-2", sizes: "(min-width: 1024px) 50vw, 100vw" },
  { img: garden, alt: "Picking fresh herbs in the Ayurvedic garden", caption: "From our garden", cls: "row-span-2", sizes: "(min-width: 1024px) 25vw, 50vw" },
];

export function LifeMosaic() {
  return (
    <section aria-labelledby="life-title" className="py-20 sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="life-title"
            eyebrow="Life at Avadiya"
            title="More than a yoga class"
            intro="Kirtan under the stars, sound journeys, karma yoga in the garden and food that doesn't come from a supermarket."
          />
          <div className="flex flex-wrap gap-3">
            <Button href="/gallery" variant="outline">
              View gallery
            </Button>
            <Button href={site.social.instagram} variant="outline" aria-label="Follow Avadiya on Instagram (opens in a new tab)">
              <Instagram className="size-4" /> @avadiya_srilanka
            </Button>
          </div>
        </div>

        <ul className="mt-12 grid grid-flow-dense auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] sm:gap-4 lg:grid-cols-4">
          {tiles.map((t) => (
            <li key={t.caption} className={`reveal group relative overflow-hidden rounded-2xl bg-stone ${t.cls}`}>
              <Image
                src={t.img}
                alt={t.alt}
                fill
                placeholder="blur"
                sizes={t.sizes}
                className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <p className="absolute bottom-3 left-4 right-4 text-sm font-medium text-white sm:bottom-4 sm:text-base">{t.caption}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
