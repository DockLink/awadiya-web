import Image from "next/image";
import { formatPrice } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { photoSpan, placeholderFor, type Section } from "@/lib/cms/ella-types";
import type { RetreatContent } from "@/lib/cms/retreat-types";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Section";
import { Check, Leaf, MapPin, Plus, WhatsAppIcon } from "@/components/ui/Icons";
import { MapFacade } from "@/components/shared/MapFacade";
import { PhotoGallery, type Photo } from "@/components/shared/PhotoGallery";
import { Steps } from "@/components/shared/Steps";
import fields from "@/public/images/retreats/stay-fields.jpg";

/* All content arrives from lib/cms/retreats.ts (Supabase, or data/*.ts as a fallback). */
type Props = { content: RetreatContent };

export const askMessage = "Hi, I have a question about the Avadiya retreat: ";

const heading = (s: Section, id: string, align?: "center") => (
  <SectionHeading id={id} eyebrow={s.eyebrow || undefined} title={s.title} intro={s.intro || undefined} align={align} />
);

/** Text with blank lines between paragraphs. */
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/* ---------- Who it's for ---------- */
export function WhoItsFor({ content }: Props) {
  const s = content.sections.who;
  if (!s.visible) return null;
  return (
    <section aria-labelledby="who-title" className="py-20 sm:py-24">
      <Container className={`grid items-center gap-10 lg:gap-16 ${s.image ? "lg:grid-cols-[1.2fr_1fr]" : ""}`}>
        <div>
          {heading(s, "who-title")}
          {content.whoPoints.length > 0 && (
            <ul className="mt-8 space-y-6">
              {content.whoPoints.map((p) => (
                <li key={p.id} className="reveal flex gap-4">
                  <span className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-moss/15 text-moss">
                    <Leaf className="size-4" />
                  </span>
                  <div>
                    <h3 className="font-sans text-lg font-medium text-forest">{p.title}</h3>
                    {p.text && <p className="mt-1 leading-relaxed text-muted">{p.text}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {s.message && <p className="mt-8 text-muted">{s.message}</p>}
        </div>
        {s.image && (
          <div className="reveal relative aspect-[4/5] overflow-hidden rounded-2xl">
            <Image src={s.image.src} alt={s.image.alt} fill placeholder={placeholderFor(s.image.src)} sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" style={{ objectPosition: s.image.position || undefined }} />
          </div>
        )}
      </Container>
    </section>
  );
}

/* ---------- Booking terms (under the dates) ---------- */
export function BookingTerms({ content }: Props) {
  const s = content.sections.terms;
  const { deposit, payment, cancellation } = content.settings;
  const terms = [
    { label: "Deposit", value: deposit },
    { label: "Payment", value: payment },
    { label: "Cancellation", value: cancellation },
  ].filter((t) => t.value);
  if (!s.visible || terms.length === 0) return null;
  return (
    <section aria-labelledby="terms-title" className="bg-stone/60 pb-20 sm:pb-24">
      <Container>
        <h2 id="terms-title" className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-forest">
          {s.title}
        </h2>
        {s.intro && <p className="mt-2 max-w-2xl text-muted">{s.intro}</p>}
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          {terms.map((t) => (
            <div key={t.label} className="rounded-2xl bg-white p-6 ring-1 ring-forest/5">
              <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-moss">{t.label}</dt>
              <dd className="mt-2 text-muted">{t.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

/* ---------- What's included ---------- */
export function Included({ content, from }: Props & { from: { price: number; currency: string } | null }) {
  const s = content.sections.included;
  const { included, notIncluded } = content.settings;
  if (!s.visible || (included.length === 0 && notIncluded.length === 0)) return null;
  const intro = s.intro.includes("{price}") ? (from !== null ? s.intro.replace("{price}", formatPrice(from.price, from.currency)) : "") : s.intro;
  return (
    <section id="included" aria-labelledby="included-title" className="scroll-mt-32 bg-forest py-20 text-sand sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            {s.eyebrow && <Eyebrow className="text-sand/70">{s.eyebrow}</Eyebrow>}
            <h2 id="included-title" className="mt-3 text-4xl leading-[1.08] text-sand sm:text-5xl">
              {s.title}
            </h2>
            {intro && <p className="mt-4 text-lg text-sand/75">{intro}</p>}
          </div>
          <div>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {included.map((item) => (
                <li key={item} className="flex gap-3 border-b border-sand/10 pb-4">
                  <Check className="mt-0.5 size-5 shrink-0 text-[#cdd9a8]" />
                  <span className="text-sand/90">{item}</span>
                </li>
              ))}
            </ul>
            {notIncluded.length > 0 && (
              <div className="mt-8">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-sand/70">Not included</p>
                <ul className="mt-3 space-y-2 text-sand/75">
                  {notIncluded.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- A day at the retreat (timeline) ---------- */
export function RetreatDay({ content }: Props) {
  const s = content.sections.day;
  const rhythm = content.dayRhythm;
  if (!s.visible || rhythm.length === 0) return null;
  return (
    <section id="day" aria-labelledby="day-title" className="scroll-mt-32 py-20 sm:py-28">
      <Container>
        {heading(s, "day-title", "center")}
        <ol className="relative mx-auto mt-14 max-w-5xl">
          <span aria-hidden className="absolute bottom-0 left-4 top-0 w-px bg-forest/15 md:left-1/2" />
          {rhythm.map((r, i) => (
            <li key={r.id} className="reveal relative grid gap-5 pb-14 pl-12 last:pb-0 md:grid-cols-2 md:gap-14 md:pl-0">
              <span aria-hidden className="absolute left-4 top-2 size-3 -translate-x-1/2 rounded-full bg-clay ring-4 ring-sand md:left-1/2" />
              <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone ${i % 2 ? "md:order-2" : ""}`}>
                {r.image && <Image src={r.image} alt={r.imageAlt} fill placeholder={placeholderFor(r.image)} sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />}
              </div>
              <div className={`self-center ${i % 2 ? "md:text-right" : ""}`}>
                {r.label && <p className="text-xs font-medium uppercase tracking-[0.22em] text-clay">{r.label}</p>}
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

/* ---------- Day by day (only when an itinerary is entered) ---------- */
export function Itinerary({ content }: Props) {
  const s = content.sections.itinerary;
  if (!s.visible || content.itinerary.length === 0) return null;
  const groups = content.programs
    .map((p) => ({ program: p, days: content.itinerary.filter((d) => d.programId === p.id) }))
    .filter((g) => g.days.length > 0);
  return (
    <section aria-labelledby="itinerary-title" className="bg-stone/60 py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        {heading(s, "itinerary-title")}
        <div className="space-y-10">
          {groups.map((g) => (
            <div key={g.program.id}>
              {groups.length > 1 && <h3 className="mb-3 text-2xl">{g.program.name}</h3>}
              <div className="divide-y divide-forest/15 border-y border-forest/15">
                {g.days.map((d, i) => (
                  <details key={d.id} className="group" open={i === 0}>
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="text-sm font-medium uppercase tracking-[0.16em] text-clay">{d.day}</span>
                        <span className="ml-3 text-lg font-medium text-forest">{d.title}</span>
                      </span>
                      <Plus className="size-5 shrink-0 text-clay transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    {d.text && <p className="-mt-1 whitespace-pre-line pb-6 pr-10 leading-relaxed text-muted">{d.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- Where you stay ---------- */
export function WhereYouStay({ content }: Props) {
  const s = content.sections.stay;
  if (!s.visible) return null;
  const { roomFacts } = content.settings;
  const photos: Photo[] = content.stayPhotos.map((p) => ({ src: p.src, alt: p.alt, span: photoSpan[p.size] }));
  return (
    <section id="stay" aria-labelledby="stay-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-28">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          {heading(s, "stay-title")}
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
        {photos.length > 0 && (
          <div className="mt-12">
            <PhotoGallery photos={photos} layout="bento" />
          </div>
        )}
      </Container>
    </section>
  );
}

/* ---------- Food ---------- */
export function Food({ content }: Props) {
  const s = content.sections.food;
  if (!s.visible) return null;
  // The first photo is large, with two squares beside it; any more follow below, two per row.
  const [main, ...rest] = content.foodPhotos;
  const more = rest.length > 2;
  return (
    <section id="food" aria-labelledby="food-title" className="scroll-mt-32 py-20 sm:py-28">
      <Container className={`grid gap-12 lg:gap-16 ${more ? "items-start" : "items-center"} ${main ? "lg:grid-cols-[1fr_1.1fr]" : ""}`}>
        <div>
          <SectionHeading id="food-title" eyebrow={s.eyebrow || undefined} title={s.title} />
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            {paragraphs(s.intro).map((p) => (
              <p key={p}>{p}</p>
            ))}
            {content.settings.dietaryNote && <p className="text-base">{content.settings.dietaryNote}</p>}
          </div>
        </div>
        {main && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className={`reveal relative overflow-hidden rounded-2xl ${more ? "row-span-2" : rest.length ? "row-span-2 aspect-[3/4]" : "col-span-2 aspect-[4/3]"}`}>
              <Image src={main.src} alt={main.alt} fill placeholder={placeholderFor(main.src)} sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
            </div>
            {rest.map((p, i) => {
              // A last photo alone in its row fills the row.
              const wide = more && i === rest.length - 1 && i % 2 === 0;
              return (
                <div key={`${i}-${typeof p.src === "string" ? p.src : p.src.src}`} className={`reveal relative overflow-hidden rounded-2xl ${wide ? "col-span-2 aspect-[2/1]" : "aspect-square"}`}>
                  <Image src={p.src} alt={p.alt} fill placeholder={placeholderFor(p.src)} sizes={wide ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} className="object-cover" />
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}

/* ---------- Rituals & community ---------- */
export function Rituals({ content }: Props) {
  const s = content.sections.rituals;
  if (!s.visible || content.rituals.length === 0) return null;
  return (
    <section aria-labelledby="rituals-title" className="bg-stone/60 py-20 sm:py-24">
      <Container>
        {heading(s, "rituals-title")}
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {content.rituals.map((c) => (
            <li key={c.id} className="reveal overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5">
              {c.image && (
                <div className="relative aspect-[4/3]">
                  <Image src={c.image} alt={c.imageAlt} fill placeholder={placeholderFor(c.image)} sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                </div>
              )}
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
export function GettingThere({ content }: Props) {
  const s = content.sections.getting;
  if (!s.visible) return null;
  const st = content.settings;
  return (
    <section id="getting-there" aria-labelledby="getting-title" className="scroll-mt-32 py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading id="getting-title" eyebrow={s.eyebrow || undefined} title={s.title} />
          {s.intro && <p className="mt-5 text-lg leading-relaxed text-muted">{s.intro}</p>}
          {content.journeys.length > 0 && (
            <ul className="mt-6 divide-y divide-forest/10 rounded-2xl bg-white ring-1 ring-forest/5">
              {content.journeys.map((j) => (
                <li key={j.id} className="flex flex-wrap items-baseline justify-between gap-2 p-5">
                  <span className="font-medium text-forest">From {j.title}</span>
                  <span className="text-muted">{[j.label, j.text].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={st.directionsUrl}>
              <MapPin className="size-5" /> Directions to {st.meetingPoint.replace(/^the /i, "")}
            </Button>
            <Button href={waLink(s.message || "Hi, I'm planning to join the Avadiya retreat and travelling from ")} variant="outline">
              Help me plan
            </Button>
          </div>

          {st.whatToBring.length > 0 && (
            <div className="mt-12">
              <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-forest">What to bring</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {st.whatToBring.map((w) => (
                  <li key={w} className="flex gap-2 text-muted">
                    <Leaf className="mt-1 size-4 shrink-0 text-moss" /> {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="lg:pt-4">
          <MapFacade
            query={st.mapQuery}
            title={`Map showing ${st.meetingPoint}, the meeting point for the Avadiya retreat`}
            image={s.image?.src ?? fields}
            imageAlt={s.image?.alt ?? "Open fields around the Avadiya retreat"}
          />
        </div>
      </Container>
    </section>
  );
}

/* ---------- How to book (off by default; the booking cards cover it) ---------- */
export function Booking({ content }: Props) {
  const s = content.sections.booking;
  if (!s.visible || content.bookingSteps.length === 0) return null;
  const offer = content.dates.find((d) => d.offer)?.offer;
  return (
    <section id="booking" aria-labelledby="booking-title" className="scroll-mt-32 bg-stone/60 py-20 sm:py-24">
      <Container>
        {heading(s, "booking-title")}
        <div className="mt-10">
          <Steps steps={content.bookingSteps.map((b) => ({ title: b.title, text: b.text }))} />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button href={waLink(s.message || "Hi, I'd like to reserve the Avadiya retreat on ")} variant="whatsapp">
            <WhatsAppIcon /> Reserve on WhatsApp
          </Button>
          {offer && <span className="rounded-full bg-clay/10 px-4 py-2 text-sm font-medium text-clay-dark">{offer}</span>}
        </div>
      </Container>
    </section>
  );
}

/* ---------- Ravana Falls teaser ---------- */
export function RavanaFalls({ content }: Props) {
  const s = content.sections.ravana;
  if (!s.visible) return null;
  return (
    <section aria-labelledby="ravana-title" className="py-20 sm:py-24">
      <Container className="rounded-3xl bg-forest p-8 text-sand sm:p-12">
        {s.eyebrow && <Eyebrow className="text-sand/70">{s.eyebrow}</Eyebrow>}
        <h2 id="ravana-title" className="mt-3 text-4xl text-sand sm:text-5xl">
          {s.title}
        </h2>
        {s.intro && <p className="mt-4 max-w-xl text-lg text-sand/80">{s.intro}</p>}
        <Button href={waLink(s.message || "Hi, please let me know when Avadiya Ravana Falls opens.")} variant="light" className="mt-8">
          Tell me when it opens
        </Button>
      </Container>
    </section>
  );
}
