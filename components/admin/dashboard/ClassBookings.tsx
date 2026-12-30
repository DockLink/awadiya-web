import Link from "next/link";
import { getClassBookables, getSpecialClassBookables } from "@/lib/booking-catalog";
import { addDays, classRunsOn, formatDay, type Bookable } from "@/lib/booking";
import { formatTimeRange, weekdayOf } from "@/lib/class-time";
import { DAYS } from "@/lib/cms/ella-types";
import type { BookingRow } from "@/components/admin/BookingCard";
import { inputCls } from "@/components/admin/fields";
import { BookingList } from "@/components/admin/dashboard/BookingList";
import { NewClassBooking, type ClassOption } from "@/components/admin/dashboard/NewClassBooking";
import type { UpcomingRow } from "@/components/admin/dashboard/Dashboard";
import { href, type Params } from "@/components/admin/dashboard/params";
import { COLUMNS, Empty, Group, LoadError, Tile, Tiles, ViewTabs, fetchAll, headcount, longDay, plural, type Db } from "@/components/admin/dashboard/shared";

const section = "classes" as const;
const timetable = (c: Bookable) =>
  c.dates.mode !== "weekly" ? c.when : c.dates.on ? `Special class · ${formatDay(c.dates.on)} · ${c.when}` : `${c.dates.days.join(", ")} · ${c.when}`;

/** Ella class bookings, following the timetable on the Ella Classes page. */
export async function ClassBookings({ db, p, today, upcoming }: { db: Db; p: Params; today: string; upcoming: UpcomingRow[] }) {
  const classes = [...(await getClassBookables()), ...(await getSpecialClassBookables())];
  const count = (status: BookingRow["status"]) => upcoming.filter((b) => b.status === status).length;

  const options: ClassOption[] = classes.map((c) => ({ id: c.id, title: c.title, label: timetable(c), price: c.price, currency: c.currency, unit: c.unit, dates: c.dates }));

  return (
    <div className="space-y-8">
      <NewClassBooking key={`${p.item}|${p.date}`} classes={options} defaultItem={p.item} defaultDate={p.date} today={today} />
      <Tiles>
        <Tile label="Guests today" value={headcount(upcoming.filter((b) => b.start_date === today))} href={href({ section, view: "day", date: today })} />
        <Tile label="Guests, next 7 days" value={headcount(upcoming.filter((b) => b.start_date <= addDays(today, 6)))} href={href({ section, view: "list" })} />
        <Tile label="New requests to confirm" value={count("new")} href={href({ section, view: "list", status: "new" })} accent={count("new") > 0} />
        <Tile label="Card payment not finished" value={count("awaiting_payment")} href={href({ section, view: "list", status: "awaiting_payment" })} />
      </Tiles>
      <ViewTabs
        label="Class booking views"
        tabs={[
          { label: "By day", href: href({ section, view: "day", date: p.date }), current: p.view === "day" },
          { label: "By class", href: href({ section, view: "class" }), current: p.view === "class" },
          { label: "All class bookings", href: href({ section, view: "list" }), current: p.view === "list" },
        ]}
      />
      {p.view === "day" && <DayView db={db} p={p} today={today} classes={classes} />}
      {p.view === "class" && <ClassView db={db} p={p} today={today} classes={classes} />}
      {p.view === "list" && <BookingList db={db} p={p} today={today} section={section} />}
    </div>
  );
}

/* ---------- By day ---------- */

/** "12 of 25 places taken" (cancelled bookings don't count), or "Full". */
function capacityLine(c: Bookable, date: string) {
  if (c.dates.mode !== "weekly" || c.dates.capacity == null) return null;
  const taken = c.dates.booked?.[date] ?? 0;
  return taken >= c.dates.capacity ? `Full (${taken} of ${c.dates.capacity} places)` : `${taken} of ${c.dates.capacity} places taken`;
}

async function DayView({ db, p, today, classes }: { db: Db; p: Params; today: string; classes: Bookable[] }) {
  const monday = addDays(p.date, -DAYS.indexOf(weekdayOf(p.date)));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const { rows: all, error } = await fetchAll<BookingRow>((a, b) =>
    db.from("bookings").select(COLUMNS).lte("start_date", days[6]).gte("end_date", days[0]).order("id").range(a, b),
  );
  if (error) return <LoadError what="this week's bookings" />;
  const rows = all.filter((b) => b.kind === "class");
  const dayRows = rows.filter((b) => b.start_date === p.date);
  const retreatGuests = headcount(all.filter((b) => b.kind === "retreat" && b.start_date <= p.date && b.end_date >= p.date));

  // Every bookable class that runs that day (even with no bookings), plus any booked class no longer on the timetable.
  const running = classes.filter((c) => classRunsOn(c, p.date));
  const classIds = new Set(running.map((c) => c.id));
  const offTimetable = [...new Set(dayRows.filter((b) => !classIds.has(b.item_id)).map((b) => b.item_id))];
  const slots = [
    ...running.map((c) => ({
      id: c.id,
      time: c.dates.mode === "weekly" ? c.dates.time : "",
      title: c.title,
      sub: [c.when, c.guide, p.date >= today ? capacityLine(c, p.date) : null].filter(Boolean).join(" · "),
    })),
    ...offTimetable.map((id) => {
      const b = dayRows.find((r) => r.item_id === id)!;
      const time = b.start_time ? formatTimeRange(b.start_time, b.duration_min ?? 60) : "";
      return { id, time: b.start_time ?? "", title: b.title, sub: [time, classes.some((c) => c.id === id) ? "no longer runs on this day" : "no longer on the timetable"].filter(Boolean).join(" · ") };
    }),
  ].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={href({ section, view: "day", date: addDays(monday, -7) })} className="rounded-full px-3 py-2 text-sm font-medium text-forest hover:bg-white" aria-label="Previous week">
          ← Week
        </Link>
        <ol className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto p-px">
          {days.map((d) => {
            const n = headcount(rows.filter((b) => b.start_date === d));
            return (
              <li key={d} className="shrink-0">
                <Link
                  href={href({ section, view: "day", date: d })}
                  aria-current={d === p.date ? "date" : undefined}
                  className="flex w-20 flex-col items-center rounded-xl bg-white px-2 py-2 text-forest ring-1 ring-forest/10 hover:ring-forest/30 aria-[current=date]:bg-forest aria-[current=date]:text-sand"
                >
                  <span className="text-xs">{d === today ? "Today" : formatDay(d, { weekday: "short" })}</span>
                  <span className="text-sm font-medium">{formatDay(d, { day: "numeric", month: "short" })}</span>
                  <span className="mt-0.5 text-xs opacity-80">{n ? plural(n, "guest") : "–"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <Link href={href({ section, view: "day", date: addDays(monday, 7) })} className="rounded-full px-3 py-2 text-sm font-medium text-forest hover:bg-white" aria-label="Next week">
          Week →
        </Link>
        <form action="/admin/dashboard" className="flex items-end gap-2">
          <input type="hidden" name="section" value={section} />
          <input type="hidden" name="view" value="day" />
          <label className="sr-only" htmlFor="go-date">
            Go to date
          </label>
          <input key={p.date} id="go-date" type="date" name="date" defaultValue={p.date} className={`${inputCls} mt-0 w-auto py-1.5`} />
          <button type="submit" className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-sand">
            Go
          </button>
          {p.date !== today && (
            <Link href={href({ section, view: "day", date: today })} className="rounded-full px-3 py-2 text-sm text-forest hover:bg-white">
              Today
            </Link>
          )}
        </form>
      </div>

      <div>
        <h2 className="text-3xl">{longDay(p.date)}</h2>
        <p className="mt-1 text-sm text-muted">
          {plural(headcount(dayRows), "guest")} booked across {plural(slots.length, "class", "classes")}.
          {retreatGuests > 0 && (
            <>
              {" "}
              <Link href={href({ section: "retreats", past: p.date < today })} className="text-forest underline">
                {plural(retreatGuests, "retreat guest")} also here this day
              </Link>
            </>
          )}
        </p>
      </div>

      {slots.length === 0 && <Empty>No classes run this day, and there are no class bookings.</Empty>}
      <div className="space-y-4">
        {slots.map((s) => (
          <Group key={s.id} title={s.title} sub={s.sub} rows={dayRows.filter((b) => b.item_id === s.id)} />
        ))}
      </div>
    </div>
  );
}

/* ---------- By class ---------- */

type SummaryRow = Pick<BookingRow, "item_id" | "title" | "start_date" | "guests" | "status">;

async function ClassView({ db, p, today, classes }: { db: Db; p: Params; today: string; classes: Bookable[] }) {
  const chosen = classes.find((c) => c.id === p.item);
  const picker = (missingTitle?: string) => (
    <form action="/admin/dashboard" className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="view" value="class" />
      <div>
        <label htmlFor="pick-item" className="block text-sm font-medium text-forest">
          Class
        </label>
        <select key={p.item} id="pick-item" name="item" defaultValue={p.item} className={`${inputCls} w-auto min-w-72 max-w-full`}>
          <option value="">All classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} · {timetable(c)}
            </option>
          ))}
          {p.item && !chosen && <option value={p.item}>{missingTitle ?? "This class"} (no longer listed)</option>}
        </select>
      </div>
      <label className="flex items-center gap-2 pb-3 text-sm text-ink">
        <input type="checkbox" name="past" value="1" defaultChecked={p.past} className="size-4 accent-forest" /> Past dates
      </label>
      <button type="submit" className="mb-0.5 rounded-full bg-forest px-4 py-2.5 text-sm font-medium text-sand">
        Show
      </button>
    </form>
  );

  if (!p.item) {
    const { rows, error } = await fetchAll<SummaryRow>((a, b) => {
      const q = db.from("bookings").select("id, item_id, title, start_date, guests, status").eq("kind", "class");
      return (p.past ? q.lt("end_date", today) : q.gte("end_date", today)).order("id").range(a, b);
    });
    if (error) return <LoadError what="the class bookings" />;
    const listed = new Set(classes.map((c) => c.id));
    const gone = [...new Map(rows.filter((b) => !listed.has(b.item_id)).map((b) => [b.item_id, b.title]))];
    const lines = [
      ...classes.map((c) => ({ id: c.id, title: c.title, when: timetable(c) })),
      ...gone.map(([id, title]) => ({ id, title, when: "No longer on the timetable" })),
    ];
    return (
      <div className="space-y-6">
        {picker()}
        {lines.length === 0 ? (
          <Empty>No bookable classes yet.</Empty>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-forest/10">
            <table className="w-full text-left text-sm">
              <caption className="px-4 pt-4 text-left text-muted">{p.past ? "Past bookings" : "Upcoming bookings"} for each class. Choose a class to see its guests.</caption>
              <thead className="text-xs uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Class</th>
                  <th className="px-4 py-3 font-medium">Runs</th>
                  <th className="px-4 py-3 text-right font-medium">Guests</th>
                  <th className="px-4 py-3 text-right font-medium">Paid</th>
                  <th className="px-4 py-3 text-right font-medium">To confirm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {lines.map((l) => {
                  const r = rows.filter((b) => b.item_id === l.id);
                  const toConfirm = r.filter((b) => b.status === "new").length;
                  return (
                    <tr key={l.id}>
                      <td className="px-4 py-2.5">
                        <Link href={href({ section, view: "class", item: l.id, past: p.past })} className="font-medium text-forest hover:underline">
                          {l.title}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 text-muted">{l.when}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{headcount(r)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{headcount(r.filter((b) => b.status === "paid"))}</td>
                      <td className={`px-4 py-2.5 text-right tabular-nums ${toConfirm ? "font-medium text-clay-dark" : "text-muted"}`}>{toConfirm || "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  const query = db.from("bookings").select(COLUMNS).eq("kind", "class").eq("item_id", p.item).order("start_date", { ascending: !p.past }).limit(500);
  const { data, error } = await (p.past ? query.lt("end_date", today) : query.gte("end_date", today));
  if (error) return <LoadError what="this class's bookings" />;
  const rows = (data ?? []) as BookingRow[];
  const title = chosen?.title ?? rows[0]?.title ?? "This class";

  // Upcoming: every day the class runs within its booking window (empty days too), plus any other booked day.
  const dates = new Set(rows.map((b) => b.start_date));
  if (!p.past && chosen?.dates.mode === "weekly") {
    for (let i = 0; i <= chosen.dates.daysAhead; i++) {
      const d = addDays(today, i);
      if (classRunsOn(chosen, d)) dates.add(d);
    }
  }
  const sorted = [...dates].sort();
  if (p.past) sorted.reverse();

  return (
    <div className="space-y-6">
      {picker(rows[0]?.title)}
      <div>
        <Link href={href({ section, view: "class", past: p.past })} className="text-sm text-forest hover:underline">
          ← All classes
        </Link>
        <h2 className="mt-2 text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-muted">
          {p.past ? "Past dates, newest first." : "Upcoming dates."} {plural(headcount(rows), "guest")} in all.
        </p>
      </div>
      {sorted.length === 0 && <Empty>No bookings {p.past ? "in the past" : "coming up"}.</Empty>}
      <div className="space-y-4">
        {sorted.map((d) => (
          <div key={d} className="space-y-1">
            <Group title={longDay(d)} sub={chosen?.when} rows={rows.filter((b) => b.start_date === d)} />
            <Link href={href({ section, view: "day", date: d })} className="ml-4 text-xs text-forest hover:underline">
              See all classes on this day →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
