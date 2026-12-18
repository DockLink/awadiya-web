"use client";

import { DAYS, type ClassSession, type Day } from "@/lib/cms/ella-types";
import { DAY_NAMES, formatTime, weekdayOf } from "@/lib/class-time";
import { useToday } from "@/components/booking/controls";

/**
 * The whole week at a glance, like the printed timetable.
 * Desktop: a grid of start times × days. Mobile: one block per day.
 * Today (Sri Lanka time) is highlighted once the page is in the browser.
 */
export function WeeklyTimetable({ slots }: { slots: ClassSession[] }) {
  const todayIso = useToday();
  const today: Day | null = todayIso ? weekdayOf(todayIso) : null;
  const times = [...new Set(slots.map((s) => s.time))].sort();
  const at = (day: Day, time: string) => slots.filter((s) => s.time === time && s.days.includes(day));
  const onDay = (day: Day) => slots.filter((s) => s.days.includes(day)).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      {/* Mobile / tablet: one block per day */}
      <ol className="divide-y divide-forest/10 overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5 lg:hidden">
        {DAYS.map((d) => {
          const classes = onDay(d);
          const isToday = today === d;
          return (
            <li key={d} className={`grid grid-cols-[6.5rem_1fr] gap-4 px-5 py-4 sm:grid-cols-[9rem_1fr] sm:px-6 ${isToday ? "bg-forest/[0.06]" : ""}`}>
              <p className="pt-0.5 font-serif text-xl leading-tight text-forest">
                {DAY_NAMES[d]}
                {isToday && <span className="mt-0.5 block font-sans text-xs font-medium uppercase tracking-[0.16em] text-clay">Today</span>}
              </p>
              {classes.length ? (
                <ul className="space-y-1.5">
                  {classes.map((s) => (
                    <li key={s.id} className="flex gap-3">
                      <span className="w-[4.5rem] shrink-0 tabular-nums text-muted">{formatTime(s.time)}</span>
                      <span className="font-medium text-ink">{s.name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No classes</p>
              )}
            </li>
          );
        })}
      </ol>

      {/* Desktop: start times × days */}
      <div className="hidden overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5 lg:block">
        <table className="w-full table-fixed text-left">
          <caption className="sr-only">Weekly class timetable. All times are Sri Lanka time.</caption>
          <thead>
            <tr className="border-b border-forest/10 text-xs uppercase tracking-[0.16em] text-muted">
              <th scope="col" className="w-28 px-5 py-4 font-medium">
                Time
              </th>
              {DAYS.map((d) => (
                <th key={d} scope="col" className={`px-3 py-4 font-medium ${today === d ? "bg-forest/[0.06] text-forest" : ""}`}>
                  <abbr title={DAY_NAMES[d]} className="no-underline">
                    {d}
                  </abbr>
                  {today === d && <span className="block text-[0.65rem] normal-case tracking-normal text-clay">today</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {times.map((t) => (
              <tr key={t}>
                <th scope="row" className="whitespace-nowrap px-5 py-5 font-serif text-2xl font-normal text-forest tabular-nums">
                  {formatTime(t)}
                </th>
                {DAYS.map((d) => {
                  const classes = at(d, t);
                  return (
                    <td key={d} className={`px-3 py-5 align-top ${today === d ? "bg-forest/[0.06]" : ""}`}>
                      {classes.length ? (
                        classes.map((s) => (
                          <p key={s.id} className="font-medium leading-snug text-ink">
                            {s.name}
                            {s.teacher && <span className="block text-sm font-normal text-muted">{s.teacher}</span>}
                          </p>
                        ))
                      ) : (
                        <span className="text-forest/20">
                          <span aria-hidden>–</span>
                          <span className="sr-only">No class</span>
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
