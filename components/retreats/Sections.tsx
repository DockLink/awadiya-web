import Image, { type StaticImageData } from "next/image";
import { site } from "@/data/site";
import {
  bookingTerms,
  dietaryNote,
  groupSizeMax,
  included,
  itinerary,
  journeys,
  meetingPoint,
  ravanaFalls,
  roomFacts,
  whatToBring,
} from "@/data/retreat";
import { waLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Section";
import { Check, Leaf, MapPin, Plus, WhatsAppIcon } from "@/components/ui/Icons";
import { MapFacade } from "@/components/shared/MapFacade";
import { PhotoGallery, type Photo } from "@/components/shared/PhotoGallery";
import { Steps } from "@/components/shared/Steps";

import whoTree from "@/public/images/retreats/who-tree.jpg";
import firstLight from "@/public/images/home/day-first-light.jpg";
import morning from "@/public/images/retreats/day-morning.jpg";
import midday from "@/public/images/retreats/day-midday.jpg";
import afternoon from "@/public/images/home/day-afternoon.jpg";
import dusk from "@/public/images/retreats/day-dusk.jpg";
import night from "@/public/images/retreats/day-night.jpg";
import house from "@/public/images/home/avadiya-retreat.jpg";
import hut from "@/public/images/retreats/stay-hut.jpg";
import bed from "@/public/images/retreats/stay-bed.jpg";
import lounge from "@/public/images/retreats/stay-lounge.jpg";
import clay from "@/public/images/retreats/stay-clay.jpg";
import path from "@/public/images/retreats/stay-path.jpg";
import nook from "@/public/images/retreats/stay-nook.jpg";
import fields from "@/public/images/retreats/stay-fields.jpg";
import amma from "@/public/images/home/life-kitchen.jpg";
import coconut from "@/public/images/retreats/food-coconut.jpg";
import garden from "@/public/images/retreats/food-garden.jpg";
import puja from "@/public/images/retreats/ritual-puja.jpg";
import tree from "@/public/images/retreats/ritual-tree.jpg";
import blessing from "@/public/images/retreats/ritual-blessing.jpg";

const askMessage = "Hi, I have a question about the Avadiya retreat: ";

/* ---------- Who it's for ---------- */
export function WhoItsFor() {
  const points = [
    { title: "You need a real break from screens", text: "Off the grid and unplugged: four days of digital fasting and mindfulness." },
    { title: "You want to go deeper", text: "Extended daily yoga, pranayama and meditation, and the philosophy behind them." },
    { title: "You want to be held by nature", text: "River, jungle and garden, in a sanctuary where only nature sets the pace." },
  ];
  return (
    <section aria-labelledby="who-title" className="py-20 sm:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div>
          <SectionHeading id="who-title" eyebrow="Is this for you?" title="Return to your quiet centre" />
          <ul className="mt-8 space-y-6">
            {points.map((p) => (
              <li key={p.title} className="reveal flex gap-4">
                <span className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-moss/15 text-moss">
                  <Leaf className="size-4" />
                </span>
                <div>
                  <h3 className="font-sans text-lg font-medium text-forest">{p.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-muted">
            Small groups{groupSizeMax ? ` of up to ${groupSizeMax}` : ""}, all inclusive, guided by Christina and the Avadiya team.
          </p>
        </div>
        <div className="reveal relative aspect-[4/5] overflow-hidden rounded-2xl">
          <Image src={whoTree} alt="A guest bowing at the foot of a giant tree in the retreat grounds" fill placeholder="blur" sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
        </div>
      </Container>
    </section>
  );
}

/* ---------- What's included ---------- */
export function Included() {
  return (
    <section id="included" aria-labelledby="included-title" className="scroll-mt-32 bg-forest py-20 text-sand sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <Eyebrow className="text-sand/70">What&rsquo;s included</Eyebrow>
            <h2 id="included-title" className="mt-3 text-4xl leading-[1.08] text-sand sm:text-5xl">
              Everything, from the first breath to the last meal
            </h2>
            <p className="mt-4 text-lg text-sand/75">USD {site.prices.retreatFromUsd}, all inclusive, for your whole stay.</p>
          </div>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {included.map((item) => (
              <li key={item} className="flex gap-3 border-b border-sand/10 pb-4">
                <Check className="mt-0.5 size-5 shrink-0 text-[#cdd9a8]" />
                <span className="text-sand/90">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/* ---------- A day at the retreat (timeline) ---------- */
const rhythm: { time: string; title: string; text: string; img: StaticImageData; alt: string }[] = [
  { time: "First light", title: "Breath and stillness", text: "Pranayama and meditation as the jungle wakes around you.", img: firstLight, alt: "Meditating on the rocks beside a jungle waterfall" },
  { time: "Morning", title: "Extended practice", text: "A long, unhurried yoga practice in the open-air shala.", img: morning, alt: "A guest practising a handstand in the Avadiya shala, fields beyond" },
  { time: "Midday", title: "Nourish", text: "Vegetarian food and herbal drinks, shared together in the garden.", img: midday, alt: "Guests and the Avadiya team holding plates of food in the garden" },
  { time: "Afternoon", title: "River and jungle", text: "Cool off at the river, walk barefoot through the jungle, meet the medicinal plants of the Ayurvedic garden. Or simply relax and just be.", img: afternoon, alt: "A guest at the river beside the retreat" },
  { time: "Dusk", title: "Ritual and reflection", text: "Yoga philosophy, ritual and firelight as the day fades.", img: dusk, alt: "A fire ritual at the retreat after dark" },
  { time: "Night", title: "Unplugged", text: "No Wi-Fi, no screens. Just the stars and the sounds of the jungle.", img: night, alt: "Stars over the treetops at night" },
];

export function RetreatDay() {
  return (
    <section id="day" aria-labelledby="day-title" className="scroll-mt-32 py-20 sm:py-28">
      <Container>
        <SectionHeading id="day-title" eyebrow="A day at the retreat" title="Follow the light, not the clock" intro="Every day has its own rhythm. Exact timings are shared with you when you book." align="center" />
        <ol className="relative mx-auto mt-14 max-w-5xl">
          <span aria-hidden className="absolute bottom-0 left-4 top-0 w-px bg-forest/15 md:left-1/2" />
          {rhythm.map((r, i) => (
            <li key={r.time} className="reveal relative grid gap-5 pb-14 pl-12 last:pb-0 md:grid-cols-2 md:gap-14 md:pl-0">
              <span aria-hidden className="absolute left-4 top-2 size-3 -translate-x-1/2 rounded-full bg-clay ring-4 ring-sand md:left-1/2" />
              <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl ${i % 2 ? "md:order-2" : ""}`}>
                <Image src={r.img} alt={r.alt} fill placeholder="blur" sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
              </div>
              <div className={`self-center ${i % 2 ? "md:text-right" : ""}`}>
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-clay">{r.time}</p>
                <h3 className="mt-2 text-3xl">{r.title}</h3>
                <p className={`mt-2 max-w-sm leading-relaxed text-muted ${i % 2 ? "md:ml-auto" : ""}`}>{r.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* ---------- The 4 days (only when an itinerary is provided) ---------- */
export function Itinerary() {
  if (itinerary.length === 0) return null;
  return (
    <section aria-labelledby="itinerary-title" className="bg-stone/60 py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading id="itinerary-title" eyebrow="The four days" title="Your retreat, day by day" />
        <div className="divide-y divide-forest/15 border-y border-forest/15">
          {itinerary.map((d, i) => (
            <details key={d.day} className="group" open={i === 0}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="text-sm font-medium uppercase tracking-[0.16em] text-clay">{d.day}</span>
                  <span className="ml-3 text-lg font-medium text-forest">{d.title}</span>
                </span>
                <Plus className="size-5 shrink-0 text-clay transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="-mt-1 pb-6 pr-10 leading-relaxed text-muted">{d.text}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- Where you stay ---------- */
const stayPhotos: Photo[] = [
  { src: house, alt: "The clay-and-tile retreat house among old trees and open fields", span: "col-span-2 row-span-2" },
  { src: hut, alt: "A thatched hut raised on wooden posts in the garden", span: "row-span-2" },
  { src: bed, alt: "A simple bed with a mosquito net inside a wooden hut", span: "row-span-2" },
  { src: lounge, alt: "A clay lounge with cushions, open to the garden", span: "col-span-2" },
  { src: clay, alt: "Handmade clay walls with round windows and woven baskets", span: "col-span-2" },
  { src: path, alt: "A stone path leading to the open-sided shala", span: "row-span-2" },
  { src: nook, alt: "A quiet clay seating nook looking out to the trees", span: "row-span-2" },
  { src: fields, alt: "Open green fields and trees around the retreat", span: "col-span-2 row-span-2" },
];

export function WhereYouStay() {
  return (
    <section id="stay" aria-labelledby="stay-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-28">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          <SectionHeading
            id="stay-title"
            eyebrow="Where you stay"
            title="Clay, wood and thatch, among old trees"
            intro="Simple, natural shelters built by hand in an off-grid sanctuary. No Wi-Fi, by design. Tap a photo to look around."
          />
          {roomFacts.length > 0 && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {roomFacts.map((f) => (
                <li key={f} className="flex gap-2 text-muted">
                  <Check className="mt-0.5 size-5 shrink-0 text-moss" /> {f}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-12">
          <PhotoGallery photos={stayPhotos} layout="bento" />
        </div>
      </Container>
    </section>
  );
}

/* ---------- Food ---------- */
export function Food() {
  return (
    <section id="food" aria-labelledby="food-title" className="scroll-mt-32 py-20 sm:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading id="food-title" eyebrow="Food" title="Our food doesn’t come from a supermarket" />
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            <p>Vegetarian meals, herbal food and drinks, with herbs and plants from our organic and Ayurvedic gardens.</p>
            <p>
              Amma prepares everything in the authentic, traditional Sri Lankan way, using ancient tools that have fed
              Sri Lankans for centuries. Come and taste it for yourself.
            </p>
            {dietaryNote && <p className="text-base">{dietaryNote}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="reveal relative row-span-2 aspect-[3/4] overflow-hidden rounded-2xl">
            <Image src={amma} alt="Amma preparing coconut the traditional Sri Lankan way" fill placeholder="blur" sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
          </div>
          <div className="reveal relative aspect-square overflow-hidden rounded-2xl">
            <Image src={coconut} alt="Freshly grated coconut in a clay bowl" fill placeholder="blur" sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
          </div>
          <div className="reveal relative aspect-square overflow-hidden rounded-2xl">
            <Image src={garden} alt="Coconut palms and fruit trees in the retreat garden" fill placeholder="blur" sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Rituals & community ---------- */
export function Rituals() {
  const cards = [
    { title: "Puja ceremonies", text: "Take part in traditional ceremonies of flowers, fire and offering.", img: puja, alt: "A puja altar with flowers, fruit and offerings" },
    { title: "Karma yoga", text: "Give back by planting trees and supporting local causes.", img: tree, alt: "Two guests planting a young tree together" },
    { title: "Local traditions", text: "Share in Sri Lankan blessings and the warmth of the people who look after Avadiya.", img: blessing, alt: "An elder tying a blessing thread on a guest's wrist" },
  ];
  return (
    <section aria-labelledby="rituals-title" className="bg-stone/60 py-20 sm:py-24">
      <Container>
        <SectionHeading id="rituals-title" eyebrow="Rituals & community" title="More than a retreat" intro="Avadiya, meaning “awakening”, is a nature-based wellbeing initiative in the historic Maligawila region, with karma yoga projects that give back." />
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <li key={c.title} className="reveal overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5">
              <div className="relative aspect-[4/3]">
                <Image src={c.img} alt={c.alt} fill placeholder="blur" sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              </div>
              <div className="p-6">
                <h3 className="text-2xl">{c.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- Getting there + what to bring ---------- */
export function GettingThere() {
  return (
    <section id="getting-there" aria-labelledby="getting-title" className="scroll-mt-32 py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading id="getting-title" eyebrow="Getting there" title="We’ll meet you at Maligawila temple" />
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Transport from {meetingPoint} to the retreat is included. Tell us where you&rsquo;re travelling from (Ella,
            Colombo or the airport) and we&rsquo;ll help you plan the journey.
          </p>
          {journeys.length > 0 && (
            <ul className="mt-6 divide-y divide-forest/10 rounded-2xl bg-white ring-1 ring-forest/5">
              {journeys.map((j) => (
                <li key={j.from} className="flex flex-wrap items-baseline justify-between gap-2 p-5">
                  <span className="font-medium text-forest">From {j.from}</span>
                  <span className="text-muted">
                    {j.time} · {j.how}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={site.locations.retreat.directions}>
              <MapPin className="size-5" /> Directions to the temple
            </Button>
            <Button href={waLink("Hi, I'm planning to join the Avadiya retreat and travelling from ")} variant="outline">
              Help me plan
            </Button>
          </div>

          <div className="mt-12">
            <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-forest">What to bring</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {whatToBring.map((w) => (
                <li key={w} className="flex gap-2 text-muted">
                  <Leaf className="mt-1 size-4 shrink-0 text-moss" /> {w}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="lg:pt-4">
          <MapFacade query="Maligawila Buddha Statue, Sri Lanka" title="Map showing Maligawila temple, the meeting point for the Avadiya retreat" image={fields} imageAlt="Open fields around the Avadiya retreat" />
        </div>
      </Container>
    </section>
  );
}

/* ---------- Booking ---------- */
export function Booking() {
  const terms = [
    { label: "Deposit", value: bookingTerms.deposit },
    { label: "Payment", value: bookingTerms.payment },
    { label: "Cancellation", value: bookingTerms.cancellation },
  ].filter((t) => t.value);
  return (
    <section id="booking" aria-labelledby="booking-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        <SectionHeading id="booking-title" eyebrow="How to book" title="Booking is a conversation" intro="No accounts, no checkout. Just a message to a real person." />
        <div className="mt-10">
          <Steps
            steps={[
              { title: "Message us", text: "Send a WhatsApp with the retreat dates and how many of you are coming." },
              { title: "We confirm", text: "We check your place, answer your questions and explain how to pay." },
              { title: "Meet at the temple", text: `We collect you from ${meetingPoint} and the retreat begins.` },
            ]}
          />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button href={waLink("Hi, I'd like to reserve the Avadiya retreat on ")} variant="whatsapp">
            <WhatsAppIcon /> Reserve on WhatsApp
          </Button>
          <span className="rounded-full bg-clay/10 px-4 py-2 text-sm font-medium text-clay-dark">Bring a friend: 20% off</span>
        </div>
        {terms.length > 0 && (
          <dl className="mt-10 grid gap-4 sm:grid-cols-3">
            {terms.map((t) => (
              <div key={t.label} className="rounded-2xl bg-white p-6 ring-1 ring-forest/5">
                <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-moss">{t.label}</dt>
                <dd className="mt-2 text-muted">{t.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Container>
    </section>
  );
}

/* ---------- Ravana Falls (only when set) ---------- */
export function RavanaFalls() {
  if (!ravanaFalls) return null;
  return (
    <section aria-labelledby="ravana-title" className="py-20 sm:py-24">
      <Container className="rounded-3xl bg-forest p-8 text-sand sm:p-12">
        <Eyebrow className="text-sand/70">Coming {ravanaFalls.opens}</Eyebrow>
        <h2 id="ravana-title" className="mt-3 text-4xl text-sand sm:text-5xl">
          Avadiya Ravana Falls
        </h2>
        <p className="mt-4 max-w-xl text-lg text-sand/80">{ravanaFalls.text}</p>
        <Button href={waLink("Hi, please let me know when Avadiya Ravana Falls opens.")} variant="light" className="mt-8">
          Tell me when it opens
        </Button>
      </Container>
    </section>
  );
}

export { askMessage };
