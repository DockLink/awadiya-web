"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { bookHref, bookingTotal, classFull, classRunsOn, classStarted, formatDay, formatMoney, guestLimit, placesLabel, placesLeft, upcomingDays, type Bookable } from "@/lib/booking";
import { DAYS, LEVELS, type Day } from "@/lib/cms/ella-types";
import { formatTime, formatTimeRange, toMinutes } from "@/lib/class-time";
import { waLink } from "@/lib/whatsapp";
import { ArrowRight, WhatsAppIcon } from "@/components/ui/Icons";
import { DayPicker, GuestStepper, PhotoCarousel, useNow } from "@/components/booking/controls";

type Weekly = Extract<Bookable["dates"], { mode: "weekly" }>;
const weekly = (i: Bookable) => i.dates as Weekly;

/** One card per class time: all timetable classes that start at that time, across the week. */
type Slot = { time: string; durationMin: number; classes: Bookable[] };

function slotsOf(items: Bookable[]): Slot[] {
  const byTime = new Map<string, Bookable[]>();
  for (const i of items) {
    if (i.dates.mode !== "weekly") continue;
    byTime.set(i.dates.time, [...(byTime.get(i.dates.time) ?? []), i]);
  }
  return [...byTime.entries()]
    .sort(([a], [b]) => toMinutes(a) - toMinutes(b))
    .map(([time, classes]) => ({ time, durationMin: weekly(classes[0]).durationMin, classes }));
}

const partOfDay = (time: string) => (toMinutes(time) < 12 * 60 ? "Morning" : toMinutes(time) < 17 * 60 ? "Afternoon" : "Evening");

/** "Mon, Tue & Wed" */
const listDays = (days: Day[]) => (days.length <= 1 ? days.join("") : `${days.slice(0, -1).join(", ")} & ${days[days.length - 1]}`);

/** "Vinyasa on Mon, Tue, Wed, Sat & Sun · Hatha Flow on Thu" — or just "Hatha" when it's the same every day. */
function weekSummary(classes: Bookable[]) {
  const byName = new Map<string, Day[]>();
  for (const c of classes) byName.set(c.title, [...(byName.get(c.title) ?? []), ...weekly(c).days]);
  const entries = [...byName.entries()].map(([name, days]) => [name, DAYS.filter((d) => days.includes(d))] as const);
  if (entries.length === 1 && entries[0][1].length === 7) return entries[0][0];
  return entries.map(([name, days]) => `${name} on ${listDays(days)}`).join(" · ");
}

/** "Intermediate", or "All levels / Intermediate" when classes at this time differ. */
const levelsOf = (classes: Bookable[]) => LEVELS.filter((l) => classes.some((c) => c.level === l)).join(" / ");

/** Ella booking: one card per class time (morning, afternoon, evening), like the retreat cards. */
export function ClassBooking({ items }: { items: Bookable[] }) {
  const slots = slotsOf(items);
  return (
    <ul className="space-y-5">
      {slots.map((slot, i) => (
        <TimeCard key={slot.time} slot={slot} priority={i === 0} />
      ))}
    </ul>
  );
}

function TimeCard({ slot, priority }: { slot: Slot; priority: boolean }) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const uid = useId();
  const first = slot.classes[0];
  const allDays = DAYS.filter((d) => slot.classes.some((c) => weekly(c).days.includes(d)));
  const when = `${allDays.length === 7 ? "Every day" : listDays(allDays)} · ${formatTimeRange(slot.time, slot.durationMin)}`;
  // Photos of the classes at this time, then the shala; no repeats.
  const seen = new Set<unknown>();
  const images = slot.classes.flatMap((c) => c.images).filter((img) => (seen.has(img.src) ? false : (seen.add(img.src), true)));
  const title = `${partOfDay(slot.time)} class · ${formatTime(slot.time)}`;

  return (
    <li className="reveal overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(47_62_44/0.18)] ring-1 ring-forest/5">
      <article aria-labelledby={`${uid}-title`} className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-7 lg:grid-cols-[minmax(0,21rem)_1fr_14rem]">
        <div className="relative aspect-[16/10] md:aspect-auto md:min-h-56">
          <PhotoCarousel item={{ ...first, title, images }} sizes="(min-width: 1024px) 21rem, (min-width: 768px) 20rem, 100vw" priority={priority} />
        </div>

        <div className="flex min-w-0 flex-col md:py-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">{when}</p>
          <h3 id={`${uid}-title`} className="mt-2 text-3xl leading-tight sm:text-[2.1rem]">
            {title}
          </h3>
          {first.guide && <p className="mt-1 text-muted">Guided by {first.guide}</p>}
          <p className="mt-3 max-w-xl leading-relaxed text-ink/80">{weekSummary(slot.classes)}</p>
          <p className="mt-auto pt-4 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted">{[`${slot.durationMin} min`, "Drop-in", levelsOf(slot.classes)].filter(Boolean).join(" · ")}</p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-forest/10 pt-4 md:col-span-2 lg:col-span-1 lg:flex-col lg:items-stretch lg:justify-center lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div>
            <p className="font-serif text-3xl font-medium text-forest">{formatMoney(first.price, first.currency)}</p>
            <p className="text-sm text-muted">
              {first.unit}
              {first.priceNote ? ` · ${first.priceNote}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen((o) => !o);
              setOpened(true);
            }}
            aria-expanded={open}
            aria-controls={`${uid}-book`}
            className={`inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 font-medium transition-colors ${
              open ? "bg-stone text-forest hover:bg-stone/70" : "bg-forest text-sand hover:bg-forest-deep"
            }`}
          >
            {open ? "Close" : "Choose a day"}
            <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}>
              <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </article>

      <div id={`${uid}-book`} className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!open}>
        <div className="overflow-hidden">{opened && <TimePanel slot={slot} />}</div>
      </div>
    </li>
  );
}

/** Inside a time card: which day, what's on at this time that day, guests, total. */
function TimePanel({ slot }: { slot: Slot }) {
  const uid = useId();
  const now = useNow();
  const [guests, setGuests] = useState(1);
  const [picked, setPicked] = useState("");
  const ahead = Math.max(...slot.classes.map((c) => weekly(c).daysAhead));
  const classOn = (d: string) => slot.classes.find((c) => classRunsOn(c, d));
  const open = (d: string) => {
    const c = classOn(d);
    return Boolean(c && now && !classStarted(c, d, now));
  };
  const isFull = (d: string) => {
    const c = classOn(d);
    return Boolean(c && classFull(c, d));
  };
  const days = now ? upcomingDays(now.date, ahead + 1).filter(open) : [];
  const free = days.filter((d) => !isFull(d));
  const date = picked && free.includes(picked) ? picked : (free[0] ?? "");
  const item = date ? classOn(date) : undefined;
  const maxGuests = item ? guestLimit(item, date) : slot.classes[0].maxGuests;
  const left = item ? placesLeft(item, date) : null;
  const total = item ? bookingTotal(item, Math.min(guests, maxGuests)) : 0;

  return (
    <div className="border-t border-forest/10 bg-sand/60 p-5 sm:p-7">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <div className="min-w-0 space-y-7">
          <div>
            <DayPicker value={date} onChange={setPicked} daysAhead={ahead + 1} hide={(d) => !days.includes(d)} full={isFull} label="Which day?" />
            {now && free.length === 0 && <p className="mt-3 text-muted">No days left to book at this time. Please message us.</p>}
          </div>
          {item && (
            <div aria-live="polite" className="flex items-center gap-4 rounded-xl border border-forest bg-white p-4">
              <span className="w-24 shrink-0 font-serif text-2xl leading-none text-forest">{formatTime(slot.time)}</span>
              <span className="min-w-0 flex-1 border-l border-forest/10 pl-4">
                <span className="block font-medium text-ink">{item.title}</span>
                <span className="block text-sm text-muted">
                  {formatDay(date, { weekday: "long", day: "numeric", month: "long" })} · {formatTimeRange(slot.time, slot.durationMin)}
                  {item.level && ` · ${item.level}`}
                </span>
              </span>
            </div>
          )}
          <div className="rounded-xl bg-white p-4 ring-1 ring-forest/10">
            <GuestStepper id={`${uid}-guests`} value={Math.min(guests, maxGuests)} onChange={setGuests} max={maxGuests} />
            {item && placesLabel(item, date) && (
              <p className={`mt-2 text-sm font-medium ${left != null && left <= 5 ? "text-clay-dark" : "text-forest"}`}>{placesLabel(item, date)} in this class.</p>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-xl bg-white p-5 ring-1 ring-forest/10">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Class</dt>
              <dd className="text-right font-medium text-ink">{item ? `${item.title}, ${formatTime(slot.time)}` : "…"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Day</dt>
              <dd className="text-right font-medium text-ink">{date ? formatDay(date) : "…"}</dd>
            </div>
            {item && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">
                  {formatMoney(item.price, item.currency)} × {Math.min(guests, maxGuests)}
                </dt>
                <dd className="font-medium tabular-nums text-ink">{formatMoney(total, item.currency)}</dd>
              </div>
            )}
          </dl>
          <div>
            {item ? (
              <Link
                href={bookHref(item, Math.min(guests, maxGuests), date)}
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-clay px-6 font-medium text-white transition-colors hover:bg-clay-dark"
              >
                Reserve · {formatMoney(total, item.currency)}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <span className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-clay/40 px-6 font-medium text-white">Choose a day</span>
            )}
            <p className="mt-2.5 text-center text-xs text-muted">Next, add your details. Nothing is paid yet.</p>
            <a
              href={waLink(`Hi, I have a question about the ${formatTime(slot.time)} class: `)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-1.5 text-sm font-medium text-whatsapp-dark hover:underline"
            >
              <WhatsAppIcon className="size-4" /> Questions first? WhatsApp us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
