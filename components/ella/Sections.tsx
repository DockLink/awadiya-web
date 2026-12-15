import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/site";
import { schedule } from "@/data/schedule";
import { classStyles, ellaPrices, facilities, paymentMethods, walkInsWelcome, walkingDirections, whatToBring } from "@/data/ella";
import { teachers } from "@/data/teachers";
import { getUpcomingRetreats } from "@/lib/retreats";
import { formatDateRange, formatLkr, formatUsd } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Leaf, MapPin, WhatsAppIcon } from "@/components/ui/Icons";
import { MapFacade } from "@/components/shared/MapFacade";
import { PhotoGallery, type Photo } from "@/components/shared/PhotoGallery";
import { Steps } from "@/components/shared/Steps";
import { ScheduleTabs } from "@/components/ella/ScheduleTabs";

import teaching from "@/public/images/ella/teaching.jpg";
import shalaMats from "@/public/images/ella/shala-mats.jpg";
import shalaView from "@/public/images/ella/shala-view.jpg";
import shalaMist from "@/public/images/ella/shala-mist.jpg";
import shalaPath from "@/public/images/ella/shala-path.jpg";
import shalaGarden from "@/public/images/ella/shala-garden.jpg";
import shalaSavasana from "@/public/images/ella/shala-savasana.jpg";
import river from "@/public/images/home/interlude.jpg";

const OPEN_HOURS = "9:00 am – 8:00 pm";
const joinMessage = "Hi, I'd like to join a class on ";

/* ---------- Quick facts ---------- */
export function QuickFacts() {
  const facts = [
    { title: `${formatLkr(site.prices.ellaDropInLkr)} drop-in`, text: "Per class, mats included" },
    { title: "All levels", text: "Variations for every posture" },
    { title: "Mats & props provided", text: "Just bring yourself" },
    { title: "Rain or shine", text: "The shala stays dry" },
  ];
  return (
    <section aria-label="Class essentials" className="border-b border-forest/10 bg-stone">
      <Container className="grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
        {facts.map((f) => (
          <div key={f.title} className="flex gap-3">
            <Leaf className="mt-0.5 size-5 shrink-0 text-moss" />
            <div>
              <p className="font-medium text-forest">{f.title}</p>
              <p className="text-sm text-muted">{f.text}</p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}

/* ---------- Schedule ---------- */
export function Schedule() {
  return (
    <section id="schedule" aria-labelledby="schedule-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container>
        <SectionHeading
          id="schedule-title"
          eyebrow="Class schedule"
          title="Find your class"
          intro={`Open every day, ${OPEN_HOURS}. All times are Sri Lanka time.`}
        />
        <div className="mt-10">
          {schedule.length > 0 ? (
            <ScheduleTabs slots={schedule} />
          ) : (
            <div className="grid items-center gap-8 overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5 md:grid-cols-[1.2fr_1fr]">
              <div className="p-7 sm:p-10">
                <p className="font-serif text-3xl leading-tight text-forest sm:text-4xl">What&rsquo;s on today?</p>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
                  Send us a quick message and we&rsquo;ll tell you which classes are on today and tomorrow.
                </p>
                <Button href={waLink("Hi, which yoga classes are on today and tomorrow?")} variant="whatsapp" className="mt-7">
                  <WhatsAppIcon /> Ask for today&rsquo;s classes
                </Button>
              </div>
              <div className="relative hidden h-full min-h-72 md:block">
                <Image src={shalaMats} alt="Mats laid out and ready in the empty shala" fill placeholder="blur" sizes="40vw" className="object-cover" />
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

/* ---------- Class styles ---------- */
const styles = classStyles;

export function ClassStyles() {
  return (
    <section id="styles" aria-labelledby="styles-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        <SectionHeading id="styles-title" eyebrow="What we teach" title="Authentic yoga traditions" intro="Small groups and experienced teachers, in a beautiful natural setting." />
      </Container>
      <ul className="no-scrollbar mx-auto mt-12 flex max-w-6xl snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {styles.map((s) => (
          <li key={s.name} className="reveal group w-[72%] shrink-0 snap-start sm:w-[40%] lg:w-auto">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
              <Image src={s.img} alt={s.alt} fill placeholder="blur" sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 72vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <h3 className="mt-4 text-2xl">{s.name}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Prices ---------- */
export function Prices() {
  return (
    <section id="prices" aria-labelledby="prices-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-16">
        <SectionHeading id="prices-title" eyebrow="Prices" title="Simple, pay-as-you-go" intro="Come for one class or every day of your stay in Ella." />
        <div className="space-y-4">
          {ellaPrices.map((p) => (
            <div key={p.name} className={`reveal flex flex-wrap items-center justify-between gap-6 rounded-2xl p-7 sm:p-8 ${p.featured ? "bg-forest text-sand" : "bg-white ring-1 ring-forest/5"}`}>
              <div>
                <p className={`text-sm font-medium uppercase tracking-[0.18em] ${p.featured ? "text-sand/70" : "text-moss"}`}>{p.name}</p>
                <p className="mt-2 font-sans text-4xl font-semibold tracking-tight leading-none">
                  {formatLkr(p.priceLkr)}
                  <span className={`ml-2 font-sans text-base ${p.featured ? "text-sand/70" : "text-muted"}`}>{p.unit}</span>
                </p>
                <p className={`mt-3 max-w-sm ${p.featured ? "text-sand/80" : "text-muted"}`}>{p.description}</p>
              </div>
              <Button href={waLink(joinMessage)} variant={p.featured ? "light" : "primary"}>
                Book a class
              </Button>
            </div>
          ))}
          {paymentMethods.length > 0 && <p className="text-sm text-muted">We accept: {paymentMethods.join(" · ")}</p>}
        </div>
      </Container>
    </section>
  );
}

/* ---------- How to join ---------- */
export function HowToJoin() {
  const step2 =
    walkInsWelcome === true
      ? { title: "Message or walk in", text: "Send us a WhatsApp first, or simply walk in before class." }
      : { title: "Message us", text: "Send a quick WhatsApp with the day and time, and we'll confirm your class." };
  return (
    <section id="how-to-join" aria-labelledby="join-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          <SectionHeading id="join-title" eyebrow="How to join" title="Three easy steps" />
          <div className="relative hidden aspect-[16/7] overflow-hidden rounded-2xl lg:block">
            <Image src={teaching} alt="A teacher guiding a student into a posture" fill placeholder="blur" sizes="50vw" className="object-cover object-[50%_35%]" />
          </div>
        </div>
        <div className="mt-10">
          <Steps
            steps={[
              { title: "Pick a class", text: "Choose a time that suits your day in Ella." },
              step2,
              { title: "Arrive a little early", text: "Come 10 minutes before class to settle in. Mats and props are ready for you." },
            ]}
          />
        </div>
        <Button href={waLink(joinMessage)} variant="whatsapp" className="mt-8">
          <WhatsAppIcon /> Message us to join
        </Button>
      </Container>
    </section>
  );
}

/* ---------- Teachers ---------- */
export function Teachers() {
  if (teachers.length === 0) return null;
  return (
    <section id="teachers" aria-labelledby="teachers-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container>
        <SectionHeading id="teachers-title" eyebrow="Teachers" title={teachers.length > 1 ? "Meet your teachers" : "Meet your teacher"} />
        <ul className={`mt-12 grid gap-8 ${teachers.length > 1 ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
          {teachers.map((t) => (
            <li key={t.name} className={`reveal grid gap-6 ${teachers.length === 1 ? "items-center md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12" : ""}`}>
              <div className="relative aspect-square overflow-hidden rounded-2xl">
                <Image src={t.photo} alt={t.photoAlt} fill placeholder="blur" sizes="(min-width: 768px) 22rem, 100vw" className="object-cover object-[50%_55%]" />
              </div>
              <div>
                <h3 className="text-3xl">{t.name}</h3>
                <p className="mt-1 text-sm font-medium uppercase tracking-[0.16em] text-moss">{t.role}</p>
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{t.bio}</p>
                {t.styles && t.styles.length > 0 && <p className="mt-4 text-sm text-muted">Teaches: {t.styles.join(" · ")}</p>}
                {teachers.length === 1 && (
                  <Link href="/our-story" className="group mt-6 inline-flex items-center gap-2 font-medium text-clay hover:text-clay-dark">
                    Read our story <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- The shala ---------- */
const shalaPhotos: Photo[] = [
  { src: shalaMats, alt: "Mats laid out in the empty open-air shala, ready for class", span: "col-span-2 row-span-2" },
  { src: shalaMist, alt: "The edge of the shala on a misty morning, potted plants on the wooden deck", span: "row-span-2" },
  { src: shalaView, alt: "The thatched shala opening onto green hills and prayer flags", span: "" },
  { src: shalaPath, alt: "A stone path winding through the jungle garden to the shala", span: "" },
  { src: shalaSavasana, alt: "Students resting in savasana at the end of class", span: "col-span-2" },
  { src: shalaGarden, alt: "The garden path below the shala, lush with ferns and palms", span: "col-span-2" },
];

export function TheShala() {
  return (
    <section id="shala" aria-labelledby="shala-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <SectionHeading id="shala-title" eyebrow="The shala" title="An open-air shala in the trees" intro="A wooden deck under a thatched roof, open to the hills and tea gardens of Ella. Tap a photo to look around." />
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-forest">What to bring</h3>
              <ul className="mt-3 space-y-2 text-muted">
                {whatToBring.map((w) => (
                  <li key={w} className="flex gap-2">
                    <Leaf className="mt-1 size-4 shrink-0 text-moss" /> {w}
                  </li>
                ))}
              </ul>
            </div>
            {facilities.length > 0 && (
              <div>
                <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-forest">At the shala</h3>
                <ul className="mt-3 space-y-2 text-muted">
                  {facilities.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Leaf className="mt-1 size-4 shrink-0 text-moss" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <div className="mt-12">
          <PhotoGallery photos={shalaPhotos} layout="bento" />
        </div>
      </Container>
    </section>
  );
}

/* ---------- Find us ---------- */
export function FindUs() {
  const ella = site.locations.ella;
  return (
    <section id="find-us" aria-labelledby="find-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center lg:gap-16">
        <div>
          <SectionHeading id="find-title" eyebrow="Find us" title="On Wellawaya Road, Ella" />
          <address className="mt-6 space-y-4 not-italic text-lg leading-relaxed text-muted">
            <p>
              {ella.name}
              <br />
              {ella.street}, {ella.locality}, Sri Lanka
              <br />
              <span className="text-base">Google Maps plus code: V2FX+P3 Ella</span>
            </p>
            <p>Open daily, {OPEN_HOURS}</p>
            {walkingDirections && <p>{walkingDirections}</p>}
          </address>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={ella.directions}>
              <MapPin className="size-5" /> Get directions
            </Button>
            <Button href={waLink("Hi, I'm in Ella and looking for the shala. Can you help with directions?")} variant="outline">
              Ask the way
            </Button>
          </div>
        </div>
        <MapFacade query="V2FX+P3 Ella, Sri Lanka" title="Map showing 1 World Yoga on Wellawaya Road, Ella" image={shalaView} imageAlt="The shala at 1 World Yoga, Ella" />
      </Container>
    </section>
  );
}

/* ---------- Retreat cross-sell ---------- */
export async function RetreatCrossSell() {
  const [next] = await getUpcomingRetreats(1);
  return (
    <section aria-labelledby="deeper-title" className="pb-20 sm:pb-24">
      <Container>
        <Link href="/retreats" className="group relative isolate flex min-h-[26rem] items-end overflow-hidden rounded-3xl p-7 text-white sm:p-12">
          <Image src={river} alt="The jungle river beside the Avadiya retreat" fill placeholder="blur" sizes="(min-width: 1152px) 1152px, 100vw" className="-z-20 object-cover object-[50%_85%] transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-white/75">Want to go deeper?</p>
            <h2 id="deeper-title" className="mt-3 text-4xl leading-tight text-white sm:text-5xl">
              Four days off the grid at Avadiya
            </h2>
            <p className="mt-3 text-lg text-white/85">
              Daily practice, river, jungle and garden in Maligawila.
            </p>
            {next && (
              <p className="mt-2 text-white/85">
                Next retreat <span className="whitespace-nowrap font-medium text-white">{formatDateRange(next.start, next.end)}</span> ·{" "}
                <span className="whitespace-nowrap">
                  {formatUsd(next.priceUsd)} {next.priceNote}
                </span>
              </p>
            )}
            <span className="mt-6 inline-flex items-center gap-2 font-medium text-[#f3e3c8]">
              Explore the retreat <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </Container>
    </section>
  );
}
