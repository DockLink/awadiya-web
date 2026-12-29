"use client";

import { useState } from "react";
import { classBookableOn, classFull, classRunsOn, classStarted, formatDay, formatMoney, placesLabel, placesLeft, upcomingDays, type Bookable } from "@/lib/booking";
import { formatTime, endTime, toMinutes } from "@/lib/class-time";
import { Check } from "@/components/ui/Icons";
import { DayPicker, useNow } from "@/components/booking/controls";

type Now = { date: string; minutes: number };

/** Classes on a day, by start time; with `today`, only those that can be booked that far ahead. */
export function classesOn(items: Bookable[], date: string, today?: string) {
  return items
    .filter((i) => (today ? classBookableOn(i, date, today) : classRunsOn(i, date)))
    .sort((a, b) => (a.dates.mode === "weekly" && b.dates.mode === "weekly" ? toMinutes(a.dates.time) - toMinutes(b.dates.time) : 0));
}

/** Days (from today) that have a class still running later. */
function bookableDays(items: Bookable[], now: Now) {
  const ahead = Math.max(...items.map((i) => (i.dates.mode === "weekly" ? i.dates.daysAhead : 0)), 0);
  return upcomingDays(now.date, ahead + 1).filter((d) => classesOn(items, d, now.date).some((i) => !classStarted(i, d, now)));
}

/** Every class still to come that day is fully booked. */
const dayFull = (items: Bookable[], d: string, now: Now) => {
  const left = classesOn(items, d, now.date).filter((i) => !classStarted(i, d, now));
  return left.length > 0 && left.every((i) => classFull(i, d));
};

/**
 * Time-first class picker: choose a day, then one of that day's classes by start time.
 * Travellers plan by the clock, so the time leads and the style follows.
 */
export function ClassFinder({
  items,
  itemId,
  date,
  onChange,
  label = "Which day?",
}: {
  /** Weekly classes only. */
  items: Bookable[];
  /** The chosen class, or "" for none. */
  itemId: string;
  date: string;
  /** A class was chosen (or cleared, with ""), on a day. */
  onChange: (itemId: string, date: string) => void;
  label?: string;
}) {
  const now = useNow();
  const [browsing, setBrowsing] = useState("");
  const selected = items.find((i) => i.id === itemId);
  const days = now ? bookableDays(items, now) : [];
  const day = (selected && date) || (browsing && days.includes(browsing) ? browsing : "") || days.find((d) => now && !dayFull(items, d, now)) || days[0] || "";
  const ahead = Math.max(...items.map((i) => (i.dates.mode === "weekly" ? i.dates.daysAhead : 0)), 0);
  const onDay = classesOn(items, day, now?.date);

  const pickDay = (d: string) => {
    setBrowsing(d);
    if (!selected) return;
    // Keep the class if it also runs that day; otherwise the guest chooses again.
    const keep = classRunsOn(selected, d) && now && !classStarted(selected, d, now) && !classFull(selected, d);
    onChange(keep ? selected.id : "", d);
  };

  return (
    <div>
      <DayPicker value={day} onChange={pickDay} daysAhead={ahead + 1} hide={(d) => !days.includes(d)} full={(d) => Boolean(now && dayFull(items, d, now))} label={label} />

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-forest">{day ? `Classes on ${formatDay(day, { weekday: "long", day: "numeric", month: "long" })}` : "Classes"}</legend>
        {now === null ? (
          <div className="mt-3 space-y-2.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="block h-[4.5rem] animate-pulse rounded-xl bg-stone" />
            ))}
          </div>
        ) : onDay.length === 0 ? (
          <p className="mt-3 rounded-xl bg-white p-4 text-muted ring-1 ring-forest/10">No classes to book on this day. Please choose another day.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {onDay.map((item) => {
              if (item.dates.mode !== "weekly") return null;
              const started = classStarted(item, day, now);
              const full = !started && classFull(item, day);
              const left = placesLeft(item, day);
              const isSelected = item.id === itemId && day === date;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={started || full}
                    aria-pressed={isSelected}
                    onClick={() => onChange(item.id, day)}
                    className={`flex w-full items-center gap-4 rounded-xl border p-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:gap-5 sm:p-4 ${
                      isSelected ? "border-forest bg-white ring-2 ring-forest/15" : "border-forest/15 bg-white hover:border-forest/50"
                    }`}
                  >
                    <span className="w-[5.5rem] shrink-0 sm:w-28">
                      <span className="block font-serif text-2xl leading-none text-forest tabular-nums sm:text-[1.7rem]">{formatTime(item.dates.time)}</span>
                      <span className="mt-1 block text-xs text-muted">until {formatTime(endTime(item.dates.time, item.dates.durationMin))}</span>
                    </span>
                    <span className="min-w-0 flex-1 border-l border-forest/10 pl-4 sm:pl-5">
                      <span className="block font-medium text-ink">{item.title}</span>
                      <span className="block text-sm text-muted">
                        {started ? "Already started" : full ? "Fully booked" : item.meta}
                      </span>
                      {!started && !full && placesLabel(item, day) && (
                        <span className={`block text-sm font-medium ${left != null && left <= 5 ? "text-clay-dark" : "text-forest"}`}>{placesLabel(item, day)}</span>
                      )}
                    </span>
                    <span className="hidden text-right text-sm sm:block">
                      <span className="block font-medium text-forest">{formatMoney(item.price, item.currency)}</span>
                      <span className="text-muted">{item.unit}</span>
                    </span>
                    <span className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full border ${isSelected ? "border-forest bg-forest text-sand" : "border-forest/30"}`}>
                      {isSelected && <Check className="size-3" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>
    </div>
  );
}
