import Link from "next/link";
import { getRetreatBookables } from "@/lib/booking-catalog";
import { formatDateRange, formatPrice } from "@/lib/format";
import type { BookingRow } from "@/components/admin/BookingCard";
import { BookingList } from "@/components/admin/dashboard/BookingList";
import type { UpcomingRow } from "@/components/admin/dashboard/Dashboard";
import { href, type Params } from "@/components/admin/dashboard/params";
import { COLUMNS, Empty, Group, LoadError, Tile, Tiles, ViewTabs, counted, fetchAll, headcount, type Db } from "@/components/admin/dashboard/shared";

const section = "retreats" as const;
const SITE_STATUS = { open: "Open", few: "Few places left", full: "Full" } as const;

/** Retreat bookings, one group per retreat date on the Retreats page. */
export async function RetreatBookings({ db, p, today, upcoming }: { db: Db; p: Params; today: string; upcoming: UpcomingRow[] }) {
  const toConfirm = upcoming.filter((b) => b.status === "new").length;
  // Retreats can be priced in USD or LKR: one sum per currency, never added together.
  const sums = new Map<string, number>();
  for (const b of upcoming.filter(counted)) sums.set(b.currency, (sums.get(b.currency) ?? 0) + b.total);
  const value = sums.size ? [...sums].sort(([a], [b]) => (a === "USD" ? -1 : b === "USD" ? 1 : 0)).map(([c, n]) => formatPrice(n, c)).join(" · ") : formatPrice(0, "USD");

  return (
    <div className="space-y-8">
      <Tiles>
        <Tile label="Guests booked" value={headcount(upcoming)} href={href({ section })} />
        <Tile label="New requests to confirm" value={toConfirm} href={href({ section, view: "list", status: "new" })} accent={toConfirm > 0} />
        <Tile label="Guests paid" value={headcount(upcoming.filter((b) => b.status === "paid"))} href={href({ section, view: "list", status: "paid" })} />
        <Tile label="Value of these bookings" value={value} href={href({ section, view: "list" })} />
      </Tiles>
      <ViewTabs
        label="Retreat booking views"
        tabs={[
          { label: "Current & coming", href: href({ section, view: "retreat" }), current: p.view === "retreat" && !p.past },
          { label: "Past retreats", href: href({ section, view: "retreat", past: true }), current: p.view === "retreat" && p.past },
          { label: "All retreat bookings", href: href({ section, view: "list" }), current: p.view === "list" },
        ]}
      />
      {p.view === "list" ? <BookingList db={db} p={p} today={today} section={section} /> : <ByRetreat db={db} p={p} today={today} />}
    </div>
  );
}

async function ByRetreat({ db, p, today }: { db: Db; p: Params; today: string }) {
  const [listed, { rows, error }] = await Promise.all([
    p.past ? [] : getRetreatBookables(200),
    fetchAll<BookingRow>((a, b) => {
      const q = db.from("bookings").select(COLUMNS).eq("kind", "retreat");
      return (p.past ? q.lt("end_date", today) : q.gte("end_date", today)).order("id").range(a, b);
    }),
  ]);
  if (error) return <LoadError what="the retreat bookings" />;

  const groups = listed.map((r) => ({
    id: r.id,
    start: r.dates.mode === "fixed" ? r.dates.start : "",
    title: r.title,
    sub: [r.when, r.meta, r.guide].filter(Boolean).join(" · "),
    extra: `On the site: ${SITE_STATUS[r.status]}${r.spotsLeft != null ? `, ${r.spotsLeft} ${r.spotsLeft === 1 ? "place" : "places"} left` : ""} · ${formatPrice(r.price, r.currency)} ${r.unit}`,
    rows: rows.filter((b) => b.item_id === r.id),
  }));
  // Booked retreats that aren't on the site now (hidden, deleted or ended) still show, so no guest is lost.
  const ids = new Set(listed.map((r) => r.id));
  for (const id of new Set(rows.filter((b) => !ids.has(b.item_id)).map((b) => b.item_id))) {
    const r = rows.filter((b) => b.item_id === id);
    groups.push({ id, start: r[0].start_date, title: r[0].title, sub: formatDateRange(r[0].start_date, r[0].end_date), extra: p.past ? "" : "Not shown on the site now", rows: r });
  }
  groups.sort((a, b) => a.start.localeCompare(b.start));
  if (p.past) groups.reverse();

  if (!groups.length) return <Empty>{p.past ? "No past retreat bookings." : "No retreat dates are on the site, and there are no bookings."}</Empty>;
  return (
    <div className="space-y-4">
      {!p.past && (
        <p className="text-sm text-muted">
          Places left are set by hand in{" "}
          <Link href="/admin/retreats" className="text-forest underline">
            Retreats
          </Link>
          ; bookings don&rsquo;t change them.
        </p>
      )}
      {groups.map((g) => (
        <Group key={g.id} title={g.title} sub={g.sub} extra={g.extra} rows={g.rows} />
      ))}
    </div>
  );
}
