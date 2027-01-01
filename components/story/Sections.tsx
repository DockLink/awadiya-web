import Image from "next/image";
import { milestones, mission, openingQuote, people, story, values, vision } from "@/data/story";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Section";
import { Check } from "@/components/ui/Icons";

import christina from "@/public/images/home/christina.jpg";
import chaminda from "@/public/images/story/chaminda.jpg";
import deck from "@/public/images/story/deck.jpg";
import house from "@/public/images/home/avadiya-retreat.jpg";
import tree from "@/public/images/retreats/who-tree.jpg";
import planting from "@/public/images/story/planting.jpg";
import family from "@/public/images/story/family-planting.jpg";
import together from "@/public/images/story/together.jpg";
import ellaStudio from "@/public/images/home/ella-studio.jpg";

const photos = { christina, chaminda };

/* ---------- The story (editorial) ---------- */
export function Story() {
  const [first, ...rest] = story;
  return (
    <section aria-labelledby="story-title" className="py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-2xl">
          <Eyebrow>Where it began</Eyebrow>
          <h2 id="story-title" className="mt-3 text-4xl leading-[1.08] sm:text-5xl">
            From a shala in Ella to a sanctuary in the jungle
          </h2>
          {openingQuote && (
            <blockquote className="mt-10 border-l-2 border-clay pl-6 font-serif text-3xl italic leading-snug text-forest">
              “{openingQuote}”<footer className="mt-3 font-sans text-sm not-italic text-muted">Christina</footer>
            </blockquote>
          )}
          <p className="mt-10 text-lg leading-[1.85] text-ink/85 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-clay">
            {first}
          </p>
          <p className="mt-6 text-lg leading-[1.85] text-ink/85">{rest[0]}</p>
        </div>

        <figure className="reveal mx-auto mt-14 grid max-w-5xl gap-4 sm:grid-cols-[1fr_1.4fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
            <Image src={deck} alt="Two teachers greeting with folded hands on the wooden deck of the Ella shala" fill placeholder="blur" sizes="(min-width: 640px) 35vw, 100vw" className="object-cover" />
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl sm:aspect-auto">
            <Image src={ellaStudio} alt="A class in the open-air shala at 1 World Yoga, Ella" fill placeholder="blur" sizes="(min-width: 640px) 55vw, 100vw" className="object-cover object-[50%_30%]" />
          </div>
          <figcaption className="text-sm text-muted sm:col-span-2">1 World Yoga, Ella: where it all grew.</figcaption>
        </figure>

        <div className="mx-auto mt-14 max-w-2xl space-y-6 text-lg leading-[1.85] text-ink/85">
          {rest.slice(1).map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>

        <figure className="reveal mx-auto mt-14 max-w-5xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
            <Image src={house} alt="The clay-and-tile retreat house among old trees at Avadiya, Maligawila" fill placeholder="blur" sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" />
          </div>
          <figcaption className="mt-3 text-sm text-muted">Avadiya, Maligawila: the next step of the vision.</figcaption>
        </figure>
      </Container>
    </section>
  );
}

/* ---------- How it grew (timeline) ---------- */
export function Timeline() {
  return (
    <section aria-labelledby="timeline-title" className="bg-stone/60 py-20 sm:py-24">
      <Container>
        <SectionHeading id="timeline-title" eyebrow="How it grew" title="One vision, step by step" />
        <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
          <span aria-hidden className="absolute bottom-0 left-[5px] top-0 w-px bg-forest/20 md:bottom-auto md:left-0 md:right-0 md:top-[5px] md:h-px md:w-auto" />
          {milestones.map((m, i) => (
            <li key={m.title} className="reveal relative pl-8 md:pl-0 md:pt-10">
              <span aria-hidden className={`absolute left-0 top-1.5 size-3 rounded-full ring-4 ring-stone md:top-0 ${i === milestones.length - 1 ? "bg-clay" : "bg-moss"}`} />
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-clay">{m.year ?? `Step ${i + 1}`}</p>
              <h3 className="mt-2 text-2xl">{m.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{m.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* ---------- Vision & mission ---------- */
export function VisionMission() {
  return (
    <section aria-labelledby="vision-title" className="relative isolate overflow-hidden bg-forest-deep py-24 text-sand sm:py-32">
      <Image src={tree} alt="" fill placeholder="blur" sizes="100vw" className="-z-20 object-cover opacity-35" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-deep via-forest-deep/85 to-forest-deep/40" />
      <Container className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <Eyebrow className="text-sand/70">Our vision</Eyebrow>
          <h2 id="vision-title" className="mt-4 font-serif text-3xl leading-snug text-sand sm:text-4xl lg:text-[2.75rem]">
            “{vision}”
          </h2>
        </div>
        <div>
          <Eyebrow className="text-sand/70">Our mission</Eyebrow>
          <ul className="mt-6 space-y-4">
            {mission.map((m) => (
              <li key={m} className="flex gap-3 border-b border-sand/15 pb-4 text-sand/90">
                <Check className="mt-0.5 size-5 shrink-0 text-[#cdd9a8]" />
                {m}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Values ---------- */
export function Values() {
  return (
    <section aria-labelledby="values-title" className="py-20 sm:py-28">
      <Container>
        <SectionHeading id="values-title" eyebrow="What we value" title="Six things we live by" align="center" />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-forest/10 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v, i) => (
            <li key={v.name} className="bg-sand p-8 sm:p-10">
              <p className="font-serif text-lg text-clay">0{i + 1}</p>
              <h3 className="mt-3 text-3xl">{v.name}</h3>
              <p className="mt-2 leading-relaxed text-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- The people ---------- */
export function People() {
  return (
    <section aria-labelledby="people-title" className="bg-stone/60 py-20 sm:py-28">
      <Container>
        <SectionHeading id="people-title" eyebrow="The people" title="Who you’ll meet" />
        <ul className="mt-12 grid gap-8 md:grid-cols-2">
          {people.map((p) => (
            <li key={p.name} className="reveal grid gap-6 rounded-2xl bg-white p-6 ring-1 ring-forest/5 sm:grid-cols-[10rem_1fr] sm:p-8">
              <div className="relative aspect-square w-32 overflow-hidden rounded-full sm:w-40">
                {p.photo ? (
                  <Image src={photos[p.photo]} alt={`${p.name}, ${p.role}`} fill placeholder="blur" sizes="160px" className="object-cover object-[50%_45%]" />
                ) : (
                  <span aria-hidden className="flex size-full items-center justify-center bg-forest font-serif text-6xl text-sand">
                    {p.name[0]}
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-3xl">{p.name}</h3>
                <p className="mt-1 text-sm font-medium uppercase tracking-[0.14em] text-moss">{p.role}</p>
                <p className="mt-4 leading-relaxed text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- Community & land ---------- */
export function Community() {
  return (
    <section aria-labelledby="community-title" className="py-20 sm:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <SectionHeading id="community-title" eyebrow="Community & land" title="Karma yoga: giving back" />
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            <p>
              Guests and the Avadiya team plant trees together, and support local causes in the Maligawila region
              through collaboration, education and responsible tourism.
            </p>
            <p>Our food comes from our organic and Ayurvedic gardens, prepared the traditional Sri Lankan way.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="reveal relative row-span-2 overflow-hidden rounded-2xl">
            <Image src={family} alt="Guests and a child planting a young tree together" fill placeholder="blur" sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover" />
          </div>
          <div className="reveal relative aspect-[4/5] overflow-hidden rounded-2xl">
            <Image src={planting} alt="A guest planting a sapling in the retreat fields" fill placeholder="blur" sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover" />
          </div>
          <div className="reveal relative aspect-[4/5] overflow-hidden rounded-2xl">
            <Image src={together} alt="Guests and the Avadiya team together in the garden" fill placeholder="blur" sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover" />
          </div>
        </div>
      </Container>
    </section>
  );
}
