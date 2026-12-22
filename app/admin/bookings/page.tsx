import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { cmsEnabled } from "@/lib/supabase/env";
import { getClassBookables, getRetreatBookables } from "@/lib/booking-catalog";
import { addDays, classRunsOn, formatDay, type Bookable } from "@/lib/booking";
import { COUNTED, STATUS_LABEL, BOOKING_STATUSES, type BookingStatus } from "@/lib/booking-status";
import { formatDateRange, todayInSriLanka } from "@/lib/format";
import { formatTimeRange, weekdayOf } from "@/lib/class-time";
import { DAYS } from "@/lib/cms/ella-types";
import { AdminShell } from "@/components/admin/AdminShell";
import { BookingCard, type BookingRow } from "@/components/admin/BookingCard";
import { inputCls } from "@/components/admin/fields";

export const metadata: Metadata = { title: "Bookings" };

type Params = { view: "day" | "class" | "list"; date: string; item: string; status: BookingStatus | "all"; q: string; past: boolean };

const COLUMNS =
  "id, reference, kind, item_id, title, start_date, end_date, start_time, duration_min, guests, unit_price, total, currency, name, phone, email, experience, message, payment, status, admin_note, paid_at, created_at";

const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function readParams(sp: Record<string, string | string[] | undefined>, today: string): Params {
  const view = one(sp.view);
  const status = one(sp.status);
  return {
    view: view === "class" || view === "list" ? view : "day",
    date: isDate(one(sp.date)) ? one(sp.date) : today,
    item: one(sp.item).slice(0, 200),
    status: (BOOKING_STATUSES as readonly string[]).includes(status) ? (status as BookingStatus) : "all",
    // Kept to letters, digits and a few signs: it goes into a PostgREST filter.
    q: one(sp.q).replace(/[^\p{L}\p{N}\s@.+-]/gu, "").trim().slice(0, 60),
    past: one(sp.past) === "1",
  };
}

function href(p: Partial<Params> & { view: Params["view"] }) {
  const q = new URLSearchParams();
  q.set("view", p.view);
  if (p.date) q.set("date", p.date);
  if (p.item) q.set("item", p.item);
  if (p.status && p.status !== "all") q.set("status", p.status);
  if (p.q) q.set("q", p.q);
  if (p.past) q.set("past", "1");
  return `/admin/bookings?${q.toString()}`;
}

const counted = (b: BookingRow) => COUNTED.includes(b.status);
const headcount = (rows: BookingRow[]) => rows.filter(counted).reduce((n, b) => n + b.guests, 0);
const longDay = (iso: string) => formatDay(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** "Vinyasa · Mon 21 Dec, 9:00 – 10:30 am" or "Awakening Retreat · 17–20 Dec 2026" */
function whatLabel(b: BookingRow) {
  if (b.kind === "retreat") return `${b.title} · ${formatDateRange(b.start_date, b.end_date)}`;
  const time = b.start_time ? `, ${formatTimeRange(b.start_time, b.duration_min ?? 60)}` : "";
  return `${b.title} · ${formatDay(b.start_date)}${time}`;
}

export default function Page({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <AdminShell active="/admin/bookings" title="Bookings" viewHref="/book">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </AdminShell>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin/bookings">["searchParams"] }) {
  if (!cmsEnabled) {
    return <p className="rounded-2xl bg-white p-6 ring-1 ring-forest/10">Supabase isn&rsquo;t connected yet. Follow <code>docs/cms-setup.md</code>, then reload this page.</p>;
  }
  const { db } = await requireAdmin();
  const today = todayInSriLanka(new Date());
  const p = readParams(await searchParams, today);

  // Headline numbers: today, the next 7 days, and what needs the team.
  const [week, toConfirm, unpaid, classes, retreats] = await Promise.all([
    db.from("bookings").select("start_date, end_date, guests, status").lte("start_date", addDays(today, 6)).gte("end_date", today),
    db.from("bookings").select("id", { count: "exact", head: true }).eq("status", "new").gte("end_date", today),
    db.from("bookings").select("id", { count: "exact", head: true }).eq("status", "awaiting_payment").gte("end_date", today),
    getClassBookables(),
    getRetreatBookables(),
  ]);
  const failed = [week, toConfirm, unpaid].find((r) => r.error);
  if (failed?.error) {
    console.error("[admin] bookings load failed", failed.error);
    return (
      <p role="alert" className="rounded-2xl bg-clay/10 p-6 text-clay-dark">
        Couldn&rsquo;t load bookings: {failed.error.message}. Has <code>yarn db:migrate</code> been run?
      </p>
    );
  }
  const weekRows = (week.data ?? []) as BookingRow[];
  const onDay = (rows: BookingRow[], d: string) => rows.filter((b) => b.start_date <= d && b.end_date >= d);

  const tabs = [
    { view: "day", label: "By day" },
    { view: "class", label: "By class" },
    { view: "list", label: "All bookings" },
  ] as const;

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Guests today" value={headcount(onDay(weekRows, today))} href={href({ view: "day", date: today })} />
        <Tile label="Guests, next 7 days" value={headcount(weekRows)} href={href({ view: "list" })} />
        <Tile label="New requests to confirm" value={toConfirm.count ?? 0} href={href({ view: "list", status: "new" })} accent={(toConfirm.count ?? 0) > 0} />
        <Tile label="Card payment not finished" value={unpaid.count ?? 0} href={href({ view: "list", status: "awaiting_payment" })} />
      </dl>

      <nav aria-label="Booking views" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.view}
            href={href({ view: t.view, date: t.view === "day" ? p.date : undefined, item: t.view === "class" ? p.item : undefined })}
            aria-current={p.view === t.view ? "page" : undefined}
            className="rounded-full px-4 py-2 text-sm font-medium text-forest ring-1 ring-forest/15 hover:bg-white aria-[current=page]:bg-forest aria-[current=page]:text-sand aria-[current=page]:ring-forest"
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {p.view === "day" && <DayView db={db} p={p} today={today} classes={classes} />}
      {p.view === "class" && <ClassView db={db} p={p} today={today} classes={classes} retreats={retreats} />}
      {p.view === "list" && <ListView db={db} p={p} today={today} />}
    </div>
  );
}

function Tile({ label, value, href: to, accent = false }: { label: string; value: number; href: string; accent?: boolean }) {
  return (
    <Link href={to} className={`rounded-2xl p-4 ring-1 hover:ring-forest/30 ${accent ? "bg-clay/10 ring-clay/30" : "bg-white ring-forest/10"}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`mt-1 font-serif text-4xl ${accent ? "text-clay-dark" : "text-forest"}`}>{value}</dd>
    </Link>
  );
}

type Db = Awaited<ReturnType<typeof requireAdmin>>["db"];

function LoadError({ what }: { what: string }) {
  return (
    <p role="alert" className="rounded-2xl bg-clay/10 p-6 text-clay-dark">
      Couldn&rsquo;t load {what}. Please reload the page.
    </p>
  );
}

/** Counted bookings first (by when they were made), then cancelled and unfinished ones. */
function sortForGroup(rows: BookingRow[]) {
  return [...rows].sort((a, b) => Number(counted(b)) - Number(counted(a)) || a.created_at.localeCompare(b.created_at));
}

/** A class (or retreat) on one day: headcount and its bookings. */
function Group({ title, sub, rows }: { title: string; sub?: string; rows: BookingRow[] }) {
  const guests = headcount(rows);
  const paid = rows.filter((b) => b.status === "paid").reduce((n, b) => n + b.guests, 0);
  const others = rows.length - rows.filter(counted).length;
  return (
    <section className="rounded-2xl bg-stone/50 p-4 ring-1 ring-forest/10 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h3 className="font-serif text-2xl text-forest">{title}</h3>
          {sub && <p className="text-sm text-muted">{sub}</p>}
        </div>
        <p className="text-sm text-ink">
          <strong className="text-lg text-forest">{guests}</strong> {guests === 1 ? "guest" : "guests"}
          {paid > 0 && <span className="text-muted"> · {paid} paid</span>}
          {others > 0 && <span className="text-muted"> · {others} not counted</span>}
        </p>
      </div>
      {rows.length ? (
        <ul className="mt-3 space-y-2">
          {sortForGroup(rows).map((b) => (
            <BookingCard key={b.id} b={b} whatLabel={whatLabel(b)} />
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">No bookings yet.</p>
      )}
    </section>
  );
}

/* ---------- By day ---------- */

async function DayView({ db, p, today, classes }: { db: Db; p: Params; today: string; classes: Bookable[] }) {
  const monday = addDays(p.date, -DAYS.indexOf(weekdayOf(p.date)));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const { data, error } = await db.from("bookings").select(COLUMNS).lte("start_date", days[6]).gte("end_date", days[0]);
  if (error) return <LoadError what="this week's bookings" />;
  const rows = (data ?? []) as BookingRow[];
  const dayRows = rows.filter((b) => b.start_date <= p.date && b.end_date >= p.date);

  // Every bookable class that runs that day (even with no bookings), plus any booked class no longer on the timetable.
  const running = classes.filter((c) => classRunsOn(c, p.date));
  const classIds = new Set(running.map((c) => c.id));
  const offTimetable = [...new Set(dayRows.filter((b) => b.kind === "class" && !classIds.has(b.item_id)).map((b) => b.item_id))];
  const slots = [
    ...running.map((c) => ({
      id: c.id,
      time: c.dates.mode === "weekly" ? c.dates.time : "",
      title: c.title,
      sub: [c.dates.mode === "weekly" ? formatTimeRange(c.dates.time, c.dates.durationMin) : "", c.guide].filter(Boolean).join(" · "),
    })),
    ...offTimetable.map((id) => {
      const b = dayRows.find((r) => r.item_id === id)!;
      return { id, time: b.start_time ?? "", title: b.title, sub: `${b.start_time ? formatTimeRange(b.start_time, b.duration_min ?? 60) : ""} · no longer on the timetable` };
    }),
  ].sort((a, b) => a.time.localeCompare(b.time));
  const retreatIds = [...new Set(dayRows.filter((b) => b.kind === "retreat").map((b) => b.item_id))];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={href({ view: "day", date: addDays(monday, -7) })} className="rounded-full px-3 py-2 text-sm font-medium text-forest hover:bg-white" aria-label="Previous week">
          ← Week
        </Link>
        <ol className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
          {days.map((d) => {
            const n = headcount(rows.filter((b) => b.start_date <= d && b.end_date >= d));
            return (
              <li key={d} className="shrink-0">
                <Link
                  href={href({ view: "day", date: d })}
                  aria-current={d === p.date ? "date" : undefined}
                  className="flex w-20 flex-col items-center rounded-xl bg-white px-2 py-2 text-forest ring-1 ring-forest/10 hover:ring-forest/30 aria-[current=date]:bg-forest aria-[current=date]:text-sand"
                >
                  <span className="text-xs">{d === today ? "Today" : formatDay(d, { weekday: "short" })}</span>
                  <span className="text-sm font-medium">{formatDay(d, { day: "numeric", month: "short" })}</span>
                  <span className="mt-0.5 text-xs opacity-80">{n ? `${n} ${n === 1 ? "guest" : "guests"}` : "–"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <Link href={href({ view: "day", date: addDays(monday, 7) })} className="rounded-full px-3 py-2 text-sm font-medium text-forest hover:bg-white" aria-label="Next week">
          Week →
        </Link>
        <form action="/admin/bookings" className="flex items-end gap-2">
          <input type="hidden" name="view" value="day" />
          <label className="sr-only" htmlFor="go-date">
            Go to date
          </label>
          <input id="go-date" type="date" name="date" defaultValue={p.date} className={`${inputCls} mt-0 w-auto py-1.5`} />
          <button type="submit" className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-sand">
            Go
          </button>
          {p.date !== today && (
            <Link href={href({ view: "day", date: today })} className="rounded-full px-3 py-2 text-sm text-forest hover:bg-white">
              Today
            </Link>
          )}
        </form>
      </div>

      <div>
        <h2 className="text-3xl">{longDay(p.date)}</h2>
        <p className="mt-1 text-sm text-muted">
          {headcount(dayRows)} {headcount(dayRows) === 1 ? "guest" : "guests"} booked across {slots.length} {slots.length === 1 ? "class" : "classes"}
          {retreatIds.length ? ` and ${retreatIds.length} ${retreatIds.length === 1 ? "retreat" : "retreats"}` : ""}.
        </p>
      </div>

      {slots.length === 0 && retreatIds.length === 0 && <p className="rounded-2xl bg-white p-6 text-muted ring-1 ring-forest/10">No classes run this day, and there are no bookings.</p>}

      <div className="space-y-4">
        {slots.map((s) => (
          <Group key={s.id} title={s.title} sub={s.sub} rows={dayRows.filter((b) => b.item_id === s.id)} />
        ))}
      </div>

      {retreatIds.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl">Retreats on this day</h2>
          {retreatIds.map((id) => {
            const r = dayRows.filter((b) => b.item_id === id);
            return <Group key={id} title={r[0].title} sub={formatDateRange(r[0].start_date, r[0].end_date)} rows={r} />;
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- By class ---------- */

async function ClassView({ db, p, today, classes, retreats }: { db: Db; p: Params; today: string; classes: Bookable[]; retreats: Bookable[] }) {
  const options = [...classes, ...retreats];
  const item = p.item || options[0]?.id || "";
  const chosen = options.find((o) => o.id === item);

  let query = db.from("bookings").select(COLUMNS).eq("item_id", item).order("start_date", { ascending: !p.past }).limit(500);
  query = p.past ? query.lt("end_date", today) : query.gte("end_date", today);
  const { data, error } = item ? await query : { data: [], error: null };
  if (error) return <LoadError what="this class's bookings" />;
  const rows = (data ?? []) as BookingRow[];
  const title = chosen?.title ?? rows[0]?.title ?? "This booking";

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
      <form action="/admin/bookings" className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="view" value="class" />
        <div>
          <label htmlFor="pick-item" className="block text-sm font-medium text-forest">
            Class or retreat
          </label>
          <select id="pick-item" name="item" defaultValue={item} className={`${inputCls} w-auto min-w-72`}>
            {classes.length > 0 && (
              <optgroup label="Ella classes">
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} · {c.dates.mode === "weekly" ? `${c.dates.days.join(", ")} ${c.when}` : c.when}
                  </option>
                ))}
              </optgroup>
            )}
            {retreats.length > 0 && (
              <optgroup label="Retreats">
                {retreats.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} · {r.when}
                  </option>
                ))}
              </optgroup>
            )}
            {item && !chosen && <option value={item}>{title} (no longer listed)</option>}
          </select>
        </div>
        <label className="flex items-center gap-2 pb-3 text-sm text-ink">
          <input type="checkbox" name="past" value="1" defaultChecked={p.past} className="size-4 accent-forest" /> Past dates
        </label>
        <button type="submit" className="mb-0.5 rounded-full bg-forest px-4 py-2.5 text-sm font-medium text-sand">
          Show
        </button>
      </form>

      {options.length === 0 && !item && <p className="text-muted">No bookable classes or retreats yet.</p>}

      {item && (
        <>
          <div>
            <h2 className="text-3xl">{title}</h2>
            <p className="mt-1 text-sm text-muted">
              {p.past ? "Past dates, newest first." : "Upcoming dates."} {headcount(rows)} {headcount(rows) === 1 ? "guest" : "guests"} in all.
            </p>
          </div>
          {sorted.length === 0 && <p className="rounded-2xl bg-white p-6 text-muted ring-1 ring-forest/10">No bookings {p.past ? "in the past" : "coming up"}.</p>}
          <div className="space-y-4">
            {sorted.map((d) => {
              const r = rows.filter((b) => b.start_date === d);
              const sub = chosen?.kind === "retreat" || r[0]?.kind === "retreat" ? formatDateRange(d, r[0]?.end_date ?? d) : chosen?.when;
              return (
                <div key={d} className="space-y-1">
                  <Group title={longDay(d)} sub={sub} rows={r} />
                  <Link href={href({ view: "day", date: d })} className="ml-4 text-xs text-forest hover:underline">
                    See everything on this day →
                  </Link>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- All bookings ---------- */

async function ListView({ db, p, today }: { db: Db; p: Params; today: string }) {
  let query = db.from("bookings").select(COLUMNS).order("created_at", { ascending: false }).limit(300);
  if (p.status !== "all") query = query.eq("status", p.status);
  if (!p.past) query = query.gte("end_date", today);
  if (p.q) query = query.or(`name.ilike.%${p.q}%,phone.ilike.%${p.q}%,email.ilike.%${p.q}%,reference.ilike.%${p.q}%`);
  const { data, error } = await query;
  if (error) return <LoadError what="bookings" />;
  const rows = (data ?? []) as BookingRow[];

  const filters: { status: Params["status"]; label: string }[] = [{ status: "all", label: "All" }, ...BOOKING_STATUSES.map((s) => ({ status: s, label: STATUS_LABEL[s] }))];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.status}
            href={href({ view: "list", status: f.status, q: p.q, past: p.past })}
            aria-current={p.status === f.status ? "true" : undefined}
            className="rounded-full bg-white px-3 py-1.5 text-sm text-forest ring-1 ring-forest/10 hover:ring-forest/30 aria-[current=true]:bg-forest aria-[current=true]:text-sand"
          >
            {f.label}
          </Link>
        ))}
      </div>
      <form action="/admin/bookings" className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="view" value="list" />
        {p.status !== "all" && <input type="hidden" name="status" value={p.status} />}
        <div>
          <label htmlFor="q" className="block text-sm font-medium text-forest">
            Search name, phone, email or reference
          </label>
          <input id="q" name="q" type="search" defaultValue={p.q} className={`${inputCls} w-72`} />
        </div>
        <label className="flex items-center gap-2 pb-3 text-sm text-ink">
          <input type="checkbox" name="past" value="1" defaultChecked={p.past} className="size-4 accent-forest" /> Include past bookings
        </label>
        <button type="submit" className="mb-0.5 rounded-full bg-forest px-4 py-2.5 text-sm font-medium text-sand">
          Search
        </button>
      </form>

      <p className="text-sm text-muted">
        {rows.length === 300 ? "The 300 newest" : rows.length} {rows.length === 1 ? "booking" : "bookings"}, newest first{p.past ? "" : " (upcoming only)"}.
      </p>
      {rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-muted ring-1 ring-forest/10">No bookings match.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((b) => (
            <BookingCard key={b.id} b={b} showWhat whatLabel={whatLabel(b)} />
          ))}
        </ul>
      )}
    </div>
  );
}
