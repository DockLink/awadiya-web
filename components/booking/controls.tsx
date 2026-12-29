"use client";

import Image from "next/image";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { formatDay, placesLabel, todayInSriLankaNow, upcomingDays, type Bookable } from "@/lib/booking";
import { nowInSriLanka } from "@/lib/class-time";
import { Minus, Plus } from "@/components/ui/Icons";
import { placeholderFor } from "@/lib/cms/ella-types";

/* ---------- Today in Sri Lanka, client only ---------- */

const noop = () => () => {};
/**
 * Today's date (YYYY-MM-DD, Sri Lanka time), or null while prerendering and hydrating.
 * Keeps the current time out of the static shell, so the page stays prerendered.
 */
export function useToday() {
  return useSyncExternalStore(noop, todayInSriLankaNow, () => null);
}

const everyMinute = (onChange: () => void) => {
  const t = setInterval(onChange, 60_000);
  return () => clearInterval(t);
};
const nowKey = () => {
  const n = nowInSriLanka();
  return `${n.date}|${n.minutes}`;
};
/** Sri Lanka date and minutes after midnight, updated each minute; null while prerendering and hydrating. */
export function useNow() {
  const key = useSyncExternalStore(everyMinute, nowKey, () => null);
  return useMemo(() => {
    if (!key) return null;
    const [date, minutes] = key.split("|");
    return { date, minutes: Number(minutes) };
  }, [key]);
}

/* ---------- Guests ---------- */

export function GuestStepper({ value, onChange, max, id, label = "Guests" }: { value: number; onChange: (n: number) => void; max: number; id: string; label?: string }) {
  const btn =
    "inline-flex size-11 items-center justify-center rounded-full border border-forest/20 text-forest transition-colors hover:border-forest hover:bg-forest hover:text-sand disabled:pointer-events-none disabled:opacity-30";
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="flex items-center justify-between gap-4">
      <span id={`${id}-label`} className="text-sm font-medium text-forest">
        {label}
      </span>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One guest fewer">
          <Minus className="size-4" />
        </button>
        <output aria-live="polite" className="w-16 text-center font-medium tabular-nums text-ink">
          {value} {value === 1 ? "guest" : "guests"}
        </output>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more guest">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

/* ---------- Day chips for classes ---------- */

export function DayPicker({
  value,
  onChange,
  daysAhead,
  closed = [],
  hide,
  full,
  label = "Pick a day",
}: {
  value: string;
  onChange: (d: string) => void;
  daysAhead: number;
  /** Days the shala is closed; they are left out. */
  closed?: string[];
  /** Other days to leave out, e.g. days with no class left to book. */
  hide?: (d: string) => boolean;
  /** Days shown but fully booked: they can't be chosen. */
  full?: (d: string) => boolean;
  label?: string;
}) {
  const today = useToday();
  const days = today ? upcomingDays(today, daysAhead) : [];
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-forest">{label}</legend>
      <div className="no-scrollbar -mx-1 mt-3 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
        {today === null
          ? Array.from({ length: 7 }, (_, i) => <span key={i} className="h-[4.25rem] w-16 shrink-0 animate-pulse rounded-xl bg-stone" />)
          : days.map((d, i) => {
              if (closed.includes(d) || hide?.(d)) return null;
              const isFull = full?.(d) ?? false;
              const selected = d === value && !isFull;
              const name = formatDay(d, { weekday: "long", day: "numeric", month: "long" });
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onChange(d)}
                  disabled={isFull}
                  aria-pressed={selected}
                  aria-label={isFull ? `${name}, fully booked` : name}
                  className={`flex h-[4.25rem] w-16 shrink-0 snap-start flex-col items-center justify-center rounded-xl border text-center transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                    selected ? "border-forest bg-forest text-sand" : "border-forest/15 bg-white text-forest hover:border-forest/50 disabled:hover:border-forest/15"
                  }`}
                >
                  <span className={`text-[0.65rem] font-medium uppercase tracking-[0.14em] ${selected ? "text-sand/75" : "text-muted"}`}>
                    {i === 0 ? "Today" : i === 1 ? "Tmrw" : formatDay(d, { weekday: "short" })}
                  </span>
                  <span className="font-serif text-2xl leading-none">{formatDay(d, { day: "numeric" })}</span>
                  <span className={`text-[0.65rem] ${selected ? "text-sand/75" : isFull ? "font-semibold uppercase tracking-wide text-clay-dark" : "text-muted"}`}>
                    {isFull ? "Full" : formatDay(d, { month: "short" })}
                  </span>
                </button>
              );
            })}
      </div>
    </fieldset>
  );
}

/* ---------- Photo carousel ---------- */

export function PhotoCarousel({ item, sizes, priority = false }: { item: Bookable; sizes: string; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = item.images.length;

  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollTo({ left: el.clientWidth * i, behavior: "smooth" });
  };

  return (
    <div className="group/carousel relative h-full overflow-hidden rounded-xl bg-stone">
      <div
        ref={ref}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
        aria-roledescription="carousel"
        aria-label={`Photos: ${item.title}`}
      >
        {item.images.map((img, i) => (
          <div key={i} className="relative h-full w-full shrink-0 snap-center" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}>
            <Image src={img.src} alt={img.alt} fill placeholder={placeholderFor(img.src)} sizes={sizes} priority={priority && i === 0} className="object-cover" />
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
            {item.images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={`size-1.5 rounded-full transition-all ${i === index ? "w-4 bg-white" : "bg-white/60 hover:bg-white/90"}`}
              />
            ))}
          </div>
          {(["prev", "next"] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => go(Math.min(count - 1, Math.max(0, index + (dir === "next" ? 1 : -1))))}
              disabled={dir === "prev" ? index === 0 : index === count - 1}
              aria-label={dir === "next" ? "Next photo" : "Previous photo"}
              className={`absolute top-1/2 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-forest opacity-0 shadow transition-opacity group-hover/carousel:opacity-100 focus-visible:opacity-100 disabled:!opacity-0 sm:flex ${
                dir === "next" ? "right-2.5" : "left-2.5"
              }`}
            >
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={`size-4 ${dir === "prev" ? "rotate-180" : ""}`}>
                <path d="m8 5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </>
      )}
    </div>
  );
}

/* ---------- Badges ---------- */

export function availabilityBadge(item: Bookable): string | null {
  if (item.status === "full") return "Fully booked";
  if (item.dates.mode === "fixed" && placesLabel(item)) return placesLabel(item);
  if (typeof item.spotsLeft === "number" && item.spotsLeft <= 5) return `Only ${item.spotsLeft} ${item.spotsLeft === 1 ? "space" : "spaces"} left`;
  if (item.status === "few") return "Few spaces left";
  return null;
}
