import Image from "next/image";
import Link from "next/link";
import firstLight from "@/public/images/home/day-first-light.jpg";
import morning from "@/public/images/home/day-morning.jpg";
import afternoon from "@/public/images/home/day-afternoon.jpg";
import evening from "@/public/images/home/day-evening.jpg";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ArrowRight } from "@/components/ui/Icons";

const moments = [
  {
    time: "First light",
    title: "Breath and silence",
    text: "Pranayama and meditation as the forest wakes around you.",
    img: firstLight,
    alt: "Meditating on the rocks beside a jungle waterfall",
  },
  {
    time: "Morning",
    title: "Extended practice",
    text: "A long, unhurried yoga practice, then a nourishing vegetarian meal.",
    img: morning,
    alt: "A backbend in the shala, lit from behind by the morning sun",
  },
  {
    time: "Afternoon",
    title: "River and jungle",
    text: "Cool off at the river, walk barefoot through the jungle, meet the medicinal plants of our Ayurvedic gardens.",
    img: afternoon,
    alt: "A guest cooling off at the river beside the retreat",
  },
  {
    time: "Evening",
    title: "Fire and quiet",
    text: "Puja ceremonies, kirtan and yoga philosophy as night falls. No screens, only the sounds of the jungle.",
    img: evening,
    alt: "A fire ceremony at the retreat after dark",
  },
];

export function RetreatDay() {
  return (
    <section aria-labelledby="day-title" className="bg-stone/60 py-20 sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="day-title"
            eyebrow="A day at Avadiya"
            title="Reset your natural rhythms"
            intro="Off the grid and unplugged. A retreat day follows the light, not the clock."
          />
          <Link href="/retreats" className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-medium text-clay hover:text-clay-dark">
            See the full retreat <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Container>

      <ol className="no-scrollbar mx-auto mt-12 flex max-w-6xl snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {moments.map((m, i) => (
          <li key={m.time} className="reveal w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-auto">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
              <Image src={m.img} alt={m.alt} fill placeholder="blur" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 78vw" className="object-cover" />
              <span className="absolute left-4 top-4 rounded-full bg-black/35 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                {String(i + 1).padStart(2, "0")} · {m.time}
              </span>
            </div>
            <h3 className="mt-5 text-2xl">{m.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{m.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
