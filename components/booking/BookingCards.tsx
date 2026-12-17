"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { bookHref, bookingTotal, firstOpenDay, formatDay, formatMoney, type Bookable } from "@/lib/booking";
import { waLink } from "@/lib/whatsapp";
import { ArrowRight, Check, WhatsAppIcon } from "@/components/ui/Icons";
import { availabilityBadge, DayPicker, GuestStepper, PhotoCarousel, useToday } from "@/components/booking/controls";

/**
 * Bookable items as cards, in tabs when they span more than one group (e.g. months).
 * "Choose dates" opens an inline panel: dates, guests, live total, then on to /book.
 */
export function BookingCards({ items }: { items: Bookable[] }) {
  const groups = [...new Set(items.map((i) => i.group))];
  const [tab, setTab] = useState(groups[0]);
  const uid = useId();
  const visible = groups.length > 1 ? items.filter((i) => i.group === tab) : items;

  return (
    <div>
      {groups.length > 1 && (
        <div role="tablist" aria-label="Choose when" className="no-scrollbar mb-6 flex gap-7 overflow-x-auto border-b border-forest/10">
          {groups.map((g) => (
            <button
              key={g}
              role="tab"
              id={`${uid}-tab-${g}`}
              aria-selected={g === tab}
              aria-controls={`${uid}-panel`}
              onClick={() => setTab(g)}
              className={`-mb-px shrink-0 border-b-2 pb-3 text-[0.95rem] font-medium transition-colors ${
                g === tab ? "border-forest text-forest" : "border-transparent text-muted hover:text-forest"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      )}
      <ul id={`${uid}-panel`} role={groups.length > 1 ? "tabpanel" : undefined} aria-labelledby={groups.length > 1 ? `${uid}-tab-${tab}` : undefined} className="space-y-5">
        {visible.map((item, i) => (
          <BookingCard key={item.id} item={item} priority={i === 0} />
        ))}
      </ul>
    </div>
  );
}

function BookingCard({ item, priority }: { item: Bookable; priority: boolean }) {
  const [open, setOpen] = useState(false);
  // Keep the panel mounted after the first open, so closing animates and choices are kept.
  const [opened, setOpened] = useState(false);
  const uid = useId();
  const badge = availabilityBadge(item);
  const full = item.status === "full";
  const isClass = item.dates.mode === "pick";
  const cta = isClass ? "Choose a day" : "Choose dates";

  return (
    <li className="reveal overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(47_62_44/0.18)] ring-1 ring-forest/5">
      <article aria-labelledby={`${uid}-title`} className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-7 lg:grid-cols-[minmax(0,21rem)_1fr_14rem]">
        <div className="relative aspect-[16/10] md:aspect-auto md:min-h-56">
          <PhotoCarousel item={item} sizes="(min-width: 1024px) 21rem, (min-width: 768px) 20rem, 100vw" priority={priority} />
          {(badge || item.offer) && (
            <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
              {badge && <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-ink shadow-sm">{badge}</span>}
              {item.offer && !full && <span className="rounded-full bg-clay px-3 py-1 text-xs font-medium text-white shadow-sm">{item.offer}</span>}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col md:py-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">{item.when}</p>
          <h3 id={`${uid}-title`} className="mt-2 text-3xl leading-tight sm:text-[2.1rem]">
            {item.title}
          </h3>
          {item.guide && <p className="mt-1 text-muted">Guided by {item.guide}</p>}
          <p className="mt-3 max-w-xl leading-relaxed text-ink/80">{item.summary}</p>
          <p className="mt-auto pt-4 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted">{item.meta}</p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-forest/10 pt-4 md:col-span-2 lg:col-span-1 lg:flex-col lg:items-stretch lg:justify-center lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div>
            <p className="flex items-baseline gap-2">
              {item.kind === "retreat" && <span className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted">From</span>}
              <span className="font-serif text-3xl font-medium text-forest">{formatMoney(item.price, item.currency)}</span>
            </p>
            <p className="text-sm text-muted">
              {item.unit}
              {item.priceNote ? ` · ${item.priceNote}` : ""}
            </p>
          </div>
          {full ? (
            <a
              href={waLink(`Hi, ${item.title} (${item.when}) is full. Please add me to the waiting list.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-forest/30 px-6 font-medium text-forest transition-colors hover:bg-forest hover:text-sand"
            >
              Join the waiting list
            </a>
          ) : (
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
              {open ? "Close" : cta}
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}>
                <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      </article>

      {!full && (
        <div id={`${uid}-book`} className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!open}>
          <div className="overflow-hidden">{opened && <BookingPanel item={item} />}</div>
        </div>
      )}
    </li>
  );
}

/** The inline step: which dates, how many guests, what it comes to. */
function BookingPanel({ item }: { item: Bookable }) {
  const uid = useId();
  const today = useToday();
  const [guests, setGuests] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);
  const date = item.dates.mode === "pick" ? (picked ?? firstOpenDay(today, item) ?? "") : undefined;
  const total = bookingTotal(item, guests);
  const ready = item.dates.mode === "fixed" || Boolean(date);

  return (
    <div className="border-t border-forest/10 bg-sand/60 p-5 sm:p-7">
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
        <div className="space-y-7">
          {item.dates.mode === "fixed" ? (
            <fieldset>
              <legend className="text-sm font-medium text-forest">Your dates</legend>
              <div aria-current="true" className="mt-3 flex items-center gap-4 rounded-xl border border-forest bg-white p-4">
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-forest text-sand">
                  <Check className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-ink">{item.when}</span>
                  <span className="block text-sm text-muted">{item.meta}</span>
                </span>
                <span className="text-right text-sm">
                  <span className="block font-medium text-forest">{formatMoney(item.price, item.currency)}</span>
                  <span className="text-muted">{item.unit}</span>
                </span>
              </div>
            </fieldset>
          ) : (
            <DayPicker value={date ?? ""} onChange={setPicked} daysAhead={item.dates.daysAhead} closed={item.dates.closed} />
          )}
          <div className="rounded-xl bg-white p-4 ring-1 ring-forest/10">
            <GuestStepper id={`${uid}-guests`} value={guests} onChange={setGuests} max={item.maxGuests} />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-xl bg-white p-5 ring-1 ring-forest/10">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{item.dates.mode === "pick" ? "Day" : "Dates"}</dt>
              <dd className="text-right font-medium text-ink">{date ? formatDay(date) : item.dates.mode === "fixed" ? item.when : "…"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">
                {formatMoney(item.price, item.currency)} × {guests}
              </dt>
              <dd className="font-medium tabular-nums text-ink">{formatMoney(total, item.currency)}</dd>
            </div>
            {item.offer && <p className="rounded-lg bg-clay/10 px-3 py-2 text-xs font-medium text-clay-dark">{item.offer}, applied when we confirm</p>}
          </dl>
          <div>
            {ready ? (
              <Link
                href={bookHref(item, guests, date)}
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
              href={waLink(`Hi, I have a question about ${item.title} (${item.when}): `)}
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
