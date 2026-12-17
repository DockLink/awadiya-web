"use client";

import { useEffect, useState } from "react";
import { DAYS, type ClassSession, type Day } from "@/lib/cms/ella-types";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/Icons";

const FULL: Record<Day, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

function endTime(time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number);
  const t = h * 60 + m + minutes;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

function todayInSriLanka(): Day {
  const short = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Asia/Colombo" }).format(new Date());
  return (DAYS as readonly string[]).includes(short) ? (short as Day) : "Mon";
}

function SlotCard({ slot, day }: { slot: ClassSession; day: Day }) {
  return (
    <li className="rounded-xl bg-white p-4 ring-1 ring-forest/5">
      <p className="font-serif text-2xl leading-none text-forest tabular-nums">
        {slot.time}
        <span className="text-base text-muted"> – {endTime(slot.time, slot.durationMin)}</span>
      </p>
      <p className="mt-2 font-medium text-ink">{slot.name}</p>
      <p className="text-sm text-muted">
        {[slot.style, slot.level, `${slot.durationMin} min`, slot.teacher].filter(Boolean).join(" · ")}
      </p>
      <a
        href={waLink(`Hi, I'd like to join ${slot.name} on ${FULL[day]} at ${slot.time}.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-whatsapp-dark hover:underline"
      >
        <WhatsAppIcon className="size-4" /> Message to join
      </a>
    </li>
  );
}

/** Day tabs on mobile, weekly timetable on desktop. Highlights today (Sri Lanka time). */
export function ScheduleTabs({ slots }: { slots: ClassSession[] }) {
  const [day, setDay] = useState<Day>("Mon");
  const [today, setToday] = useState<Day | null>(null);

  useEffect(() => {
    const t = todayInSriLanka();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the current day is only known in the browser
    setToday(t);
    setDay(t);
  }, []);

  const byDay = (d: Day) => slots.filter((s) => s.days.includes(d)).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      {/* Mobile / tablet: tabs */}
      <div className="lg:hidden">
        <div role="tablist" aria-label="Day of the week" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {DAYS.map((d) => (
            <button
              key={d}
              role="tab"
              type="button"
              id={`tab-${d}`}
              aria-selected={day === d}
              aria-controls={`panel-${d}`}
              onClick={() => setDay(d)}
              className="min-h-11 shrink-0 rounded-full border border-forest/15 px-4 text-sm font-medium text-forest aria-selected:border-forest aria-selected:bg-forest aria-selected:text-sand"
            >
              {d}
              {today === d && <span className="ml-1 text-xs opacity-75">· today</span>}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`panel-${day}`} aria-labelledby={`tab-${day}`} className="mt-5">
          {byDay(day).length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {byDay(day).map((s) => (
                <SlotCard key={s.id} slot={s} day={day} />
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-white p-5 text-muted ring-1 ring-forest/5">No classes on {FULL[day]}.</p>
          )}
        </div>
      </div>

      {/* Desktop: weekly timetable, one row per class */}
      <div className="hidden overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5 lg:block">
        <table className="w-full text-left">
          <caption className="sr-only">Weekly class timetable</caption>
          <thead>
            <tr className="border-b border-forest/10 text-xs uppercase tracking-[0.16em] text-muted">
              <th scope="col" className="px-6 py-4 font-medium">Time</th>
              <th scope="col" className="px-4 py-4 font-medium">Class</th>
              {DAYS.map((d) => (
                <th key={d} scope="col" className={`w-14 px-1 py-4 text-center font-medium ${today === d ? "bg-forest/[0.06] text-forest" : ""}`}>
                  {d}
                  {today === d && <span className="block text-[0.65rem] normal-case tracking-normal text-clay">today</span>}
                </th>
              ))}
              <th scope="col" className="px-6 py-4">
                <span className="sr-only">Book</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {[...slots]
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((s) => (
                <tr key={s.id}>
                  <td className="whitespace-nowrap px-6 py-5 font-serif text-2xl text-forest tabular-nums">
                    {s.time}
                    <span className="block font-sans text-sm text-muted">until {endTime(s.time, s.durationMin)}</span>
                  </td>
                  <td className="px-4 py-5">
                    <p className="font-medium text-ink">{s.name}</p>
                    <p className="text-sm text-muted">
                      {[s.style, s.level, `${s.durationMin} min`, s.teacher].filter(Boolean).join(" · ")}
                    </p>
                  </td>
                  {DAYS.map((d) => (
                    <td key={d} className={`px-1 py-5 text-center ${today === d ? "bg-forest/[0.06]" : ""}`}>
                      {s.days.includes(d) ? (
                        <span className="inline-block size-2.5 rounded-full bg-moss" aria-label={`Runs on ${FULL[d]}`} />
                      ) : (
                        <span className="text-forest/20" aria-label={`Not on ${FULL[d]}`}>
                          –
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-6 py-5 text-right">
                    <a
                      href={waLink(`Hi, I'd like to join ${s.name} at ${s.time} on ${today && s.days.includes(today) ? FULL[today] : ""}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-whatsapp/30 px-4 text-sm font-medium text-whatsapp-dark transition-colors hover:bg-whatsapp hover:text-white"
                    >
                      <WhatsAppIcon className="size-4" /> Join
                    </a>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
