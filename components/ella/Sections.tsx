import Image from "next/image";
import Link from "next/link";
import { getUpcomingRetreats } from "@/lib/retreats";
import { formatDateRange, formatLkr, formatPrice } from "@/lib/format";
import { formatDay } from "@/lib/booking";
import { waLink } from "@/lib/whatsapp";
import { photoSpan, placeholderFor, type EllaContent, type Section } from "@/lib/cms/ella-types";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Leaf, MapPin, WhatsAppIcon } from "@/components/ui/Icons";
import { MapFacade } from "@/components/shared/MapFacade";
import { PhotoGallery, type Photo } from "@/components/shared/PhotoGallery";
import { Steps } from "@/components/shared/Steps";
import { WeeklyTimetable } from "@/components/ella/WeeklyTimetable";
import { startTimes } from "@/lib/class-time";
import shalaMats from "@/public/images/ella/shala-mats.jpg";

/* All content arrives from lib/cms/ella.ts (Supabase, or data/*.ts as a fallback). */
type Props = { content: EllaContent };

const heading = (s: Section, id: string) => (
  <SectionHeading id={id} eyebrow={s.eyebrow || undefined} title={s.title} intro={s.intro || undefined} />
);

/* ---------- Quick facts ---------- */
export function QuickFacts({ content }: Props) {
  const facts = [{ id: "price", title: `${formatLkr(content.settings.dropInPriceLkr)} drop-in`, text: "Per class, mats included" }, ...content.quickFacts];
  return (
    <section aria-label="Class essentials" className="border-b border-forest/10 bg-stone">
      <Container className="grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
        {facts.map((f) => (
          <div key={f.id} className="flex gap-3">
            <Leaf className="mt-0.5 size-5 shrink-0 text-moss" />
            <div>
              <p className="font-medium text-forest">{f.title}</p>
              {f.text && <p className="text-sm text-muted">{f.text}</p>}
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}

/* ---------- Weekly timetable + closures ---------- */
export function Schedule({ content }: Props) {
  const { sessions, closures, settings } = content;
  const s = content.sections.schedule;
  if (!s.visible || sessions.length === 0) return null;
  const soon = closures.slice(0, 4);
  return (
    <section id="schedule" aria-labelledby="schedule-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container>
        <SectionHeading
          id="schedule-title"
          eyebrow={s.eyebrow || undefined}
          title={s.title}
          intro={s.intro || undefined}
        />
        {soon.length > 0 && (
          <div role="note" className="mt-8 rounded-2xl border border-clay/30 bg-clay/5 p-5 text-forest">
            <p className="font-medium">Closed on</p>
            <ul className="mt-1 space-y-0.5 text-muted">
              {soon.map((c) => (
                <li key={c.date}>
                  {formatDay(c.date, { weekday: "long", day: "numeric", month: "long" })}
                  {c.reason && ` · ${c.reason}`}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-10">
          <WeeklyTimetable slots={sessions} />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href="#book">Book a class</Button>
          <p className="text-sm text-muted">Drop-ins welcome · {formatLkr(settings.dropInPriceLkr)} per class</p>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Special classes on a date ---------- */
const eventBadge = { open: null, few: "Few spots left", full: "Full", cancelled: "Cancelled" } as const;

export function SpecialClasses({ content }: Props) {
  const s = content.sections.events;
  const events = content.events;
  if (!s.visible || events.length === 0) return null;
  return (
    <section id="special" aria-labelledby="special-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        {heading(s, "special-title")}
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => {
            const badge = eventBadge[e.status];
            const unavailable = e.status === "full" || e.status === "cancelled";
            const when = `${formatDay(e.date, { weekday: "long", day: "numeric", month: "long" })} · ${e.time}`;
            return (
              <li key={e.id} className="reveal flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5">
                {e.image && (
                  <div className="relative aspect-[4/3]">
                    <Image src={e.image} alt={e.imageAlt} fill placeholder={placeholderFor(e.image)} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-clay">{when}</p>
                  <h3 className={`mt-2 text-2xl ${e.status === "cancelled" ? "line-through decoration-clay/60" : ""}`}>{e.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {[e.style, `${e.durationMin} min`, e.teacher && `with ${e.teacher}`].filter(Boolean).join(" · ")}
                  </p>
                  {e.description && <p className="mt-3 leading-relaxed text-muted">{e.description}</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                    <p className="font-semibold text-forest">{formatLkr(e.priceLkr ?? content.settings.dropInPriceLkr)}</p>
                    {badge && <span className="rounded-full bg-clay/10 px-3 py-1 text-xs font-medium text-clay">{badge}</span>}
                    {!unavailable && (
                      <Button href={waLink(`${s.message || "Hi, I'd like to join "}${e.title} on ${when}.`)} variant="whatsapp">
                        <WhatsAppIcon /> Save my spot
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- Class styles ---------- */
export function ClassStyles({ content }: Props) {
  const s = content.sections.styles;
  if (!s.visible || content.styles.length === 0) return null;
  return (
    <section id="styles" aria-labelledby="styles-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>{heading(s, "styles-title")}</Container>
      <ul className="no-scrollbar mx-auto mt-12 flex max-w-6xl snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] lg:overflow-visible">
        {content.styles.map((st) => (
          <li key={st.id} className="reveal group w-[72%] shrink-0 snap-start sm:w-[40%] lg:w-auto">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone">
              {st.image && (
                <Image src={st.image} alt={st.imageAlt} fill placeholder={placeholderFor(st.image)} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 72vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              )}
            </div>
            <h3 className="mt-4 text-2xl">{st.name}</h3>
            <p className="mt-1 hyphens-auto break-words text-justify text-sm leading-relaxed text-muted">{st.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Prices ---------- */
export function Prices({ content }: Props) {
  const s = content.sections.prices;
  const { prices, settings } = content;
  const passes = content.sections.passes;
  if (!s.visible || prices.length === 0) return null;
  return (
    <section id="prices" aria-labelledby="prices-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-16">
        {heading(s, "prices-title")}
        <div className="space-y-4">
          {prices.map((p) => (
            <div key={p.id} className={`reveal flex flex-wrap items-center justify-between gap-6 rounded-2xl p-7 sm:p-8 ${p.featured ? "bg-forest text-sand" : "bg-white ring-1 ring-forest/5"}`}>
              <div>
                <p className={`text-sm font-medium uppercase tracking-[0.18em] ${p.featured ? "text-sand/70" : "text-moss"}`}>{p.name}</p>
                <p className="mt-2 font-sans text-4xl font-semibold leading-none tracking-tight">
                  {formatLkr(p.priceLkr)}
                  <span className={`ml-2 font-sans text-base ${p.featured ? "text-sand/70" : "text-muted"}`}>{p.unit}</span>
                </p>
                {p.description && <p className={`mt-3 max-w-sm ${p.featured ? "text-sand/80" : "text-muted"}`}>{p.description}</p>}
              </div>
              <Button href="#book" variant={p.featured ? "light" : "primary"}>
                Book a class
              </Button>
            </div>
          ))}
          {passes.visible && passes.title && (
            <div className="reveal flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-dashed border-forest/25 p-7 sm:p-8">
              <div className="max-w-sm">
                {passes.eyebrow && <p className="text-sm font-medium uppercase tracking-[0.18em] text-moss">{passes.eyebrow}</p>}
                <p className="mt-2 font-serif text-3xl leading-tight text-forest">{passes.title}</p>
                {passes.intro && <p className="mt-3 text-muted">{passes.intro}</p>}
              </div>
              <Button href={waLink(passes.message || "Hi, I'd like to know about your class passes. ")} variant="whatsapp">
                <WhatsAppIcon /> Ask about passes
              </Button>
            </div>
          )}
          {settings.paymentMethods.length > 0 && <p className="text-sm text-muted">We accept: {settings.paymentMethods.join(" · ")}</p>}
        </div>
      </Container>
    </section>
  );
}

/* ---------- How to join ---------- */
export function HowToJoin({ content }: Props) {
  const s = content.sections.join;
  if (!s.visible || content.joinSteps.length === 0) return null;
  const walkIn = content.settings.walkInsWelcome;
  return (
    <section id="how-to-join" aria-labelledby="join-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          {heading(s, "join-title")}
          {s.image && (
            <div className="relative hidden aspect-[16/7] overflow-hidden rounded-2xl lg:block">
              <Image src={s.image.src} alt={s.image.alt} fill placeholder={placeholderFor(s.image.src)} sizes="50vw" className="object-cover" style={{ objectPosition: s.image.position || undefined }} />
            </div>
          )}
        </div>
        <div className="mt-10">
          <Steps steps={content.joinSteps.map((j) => ({ title: j.title, text: j.text }))} />
        </div>
        {walkIn !== null && (
          <p className="mt-6 text-muted">{walkIn ? "Walk-ins are welcome: just arrive a little before class." : "Please message us before you come, so we can save your mat."}</p>
        )}
        <Button href={waLink(s.message || "Hi, I'd like to join a class on ")} variant="whatsapp" className="mt-8">
          <WhatsAppIcon /> Message us to join
        </Button>
      </Container>
    </section>
  );
}

/* ---------- Teachers ---------- */
export function Teachers({ content }: Props) {
  const s = content.sections.teachers;
  const teachers = content.teachers;
  if (!s.visible || teachers.length === 0) return null;
  const title = teachers.length > 1 && s.title === "Meet your teacher" ? "Meet your teachers" : s.title;
  return (
    <section id="teachers" aria-labelledby="teachers-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container>
        <SectionHeading id="teachers-title" eyebrow={s.eyebrow || undefined} title={title} intro={s.intro || undefined} />
        <ul className={`mt-12 grid gap-8 ${teachers.length > 1 ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
          {teachers.map((t) => (
            <li key={t.id} className={`reveal grid gap-6 ${teachers.length === 1 ? "items-center md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12" : ""}`}>
              <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-stone">
                {t.photo ? (
                  <Image src={t.photo} alt={t.photoAlt} fill placeholder={placeholderFor(t.photo)} sizes="(min-width: 768px) 22rem, 100vw" className="object-cover object-[50%_55%]" />
                ) : (
                  <span aria-hidden className="font-serif text-7xl text-forest/40">
                    {t.name.charAt(0)}
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-3xl">{t.name}</h3>
                {t.role && <p className="mt-1 text-sm font-medium uppercase tracking-[0.16em] text-moss">{t.role}</p>}
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{t.bio}</p>
                {t.styles.length > 0 && <p className="mt-4 text-sm text-muted">Teaches: {t.styles.join(" · ")}</p>}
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
function BulletList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-forest">{title}</h3>
      <ul className="mt-3 space-y-2 text-muted">
        {items.map((w) => (
          <li key={w} className="flex gap-2">
            <Leaf className="mt-1 size-4 shrink-0 text-moss" /> {w}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TheShala({ content }: Props) {
  const s = content.sections.shala;
  if (!s.visible) return null;
  const photos: Photo[] = content.shalaPhotos.map((p) => ({ src: p.src, alt: p.alt, span: photoSpan[p.size] }));
  return (
    <section id="shala" aria-labelledby="shala-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          {heading(s, "shala-title")}
          <div className="grid gap-6 sm:grid-cols-2">
            <BulletList title="What to bring" items={content.settings.whatToBring} />
            <BulletList title="At the shala" items={content.settings.facilities} />
          </div>
        </div>
        {photos.length > 0 && (
          <div className="mt-12">
            <PhotoGallery photos={photos} layout="bento" />
          </div>
        )}
      </Container>
    </section>
  );
}

/* ---------- Find us ---------- */
export function FindUs({ content, locationName }: Props & { locationName: string }) {
  const s = content.sections.find;
  const st = content.settings;
  if (!s.visible) return null;
  return (
    <section id="find-us" aria-labelledby="find-title" className="scroll-mt-32 py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center lg:gap-16">
        <div>
          {heading(s, "find-title")}
          <address className="mt-6 space-y-4 not-italic text-lg leading-relaxed text-muted">
            <p>
              {locationName}
              <br />
              {st.addressLine}, Sri Lanka
              {st.plusCode && (
                <>
                  <br />
                  <span className="text-base">Google Maps plus code: {st.plusCode}</span>
                </>
              )}
            </p>
            <p>{content.sessions.length ? `Classes daily at ${startTimes(content.sessions).join(", ")}` : `Open daily, ${st.openHours}`}</p>
            {st.walkingDirections && <p className="whitespace-pre-line">{st.walkingDirections}</p>}
          </address>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={st.directionsUrl}>
              <MapPin className="size-5" /> Get directions
            </Button>
            <Button href={waLink("Hi, I'm in Ella and looking for the shala. Can you help with directions?")} variant="outline">
              Ask the way
            </Button>
          </div>
        </div>
        <MapFacade
          query={st.mapQuery}
          title={`Map showing ${locationName} on ${st.addressLine}`}
          image={s.image?.src ?? shalaMats}
          imageAlt={s.image?.alt ?? "The shala at 1 World Yoga, Ella"}
        />
      </Container>
    </section>
  );
}

/* ---------- Retreat cross-sell ---------- */
export async function RetreatCrossSell({ content }: Props) {
  const s = content.sections.crosssell;
  if (!s.visible) return null;
  const [next] = await getUpcomingRetreats(1);
  return (
    <section aria-labelledby="deeper-title" className="pb-20 sm:pb-24">
      <Container>
        <Link href="/retreats" className="group relative isolate flex min-h-[26rem] items-end overflow-hidden rounded-3xl bg-forest-deep p-7 text-white sm:p-12">
          {s.image && (
            <Image
              src={s.image.src}
              alt={s.image.alt}
              fill
              placeholder={placeholderFor(s.image.src)}
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="-z-20 object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
              style={{ objectPosition: s.image.position || undefined }}
            />
          )}
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          <div className="max-w-xl">
            {s.eyebrow && <p className="text-xs font-medium uppercase tracking-[0.28em] text-white/75">{s.eyebrow}</p>}
            <h2 id="deeper-title" className="mt-3 text-4xl leading-tight text-white sm:text-5xl">
              {s.title}
            </h2>
            {s.intro && <p className="mt-3 text-lg text-white/85">{s.intro}</p>}
            {next && (
              <p className="mt-2 text-white/85">
                Next retreat <span className="whitespace-nowrap font-medium text-white">{formatDateRange(next.start, next.end)}</span> ·{" "}
                <span className="whitespace-nowrap">
                  {formatPrice(next.price, next.currency)} {next.priceNote}
                </span>
              </p>
            )}
            <span className="mt-6 inline-flex items-center gap-2 font-medium text-[#f3e3c8]">
              {s.message || "Explore the retreat"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </Container>
    </section>
  );
}
