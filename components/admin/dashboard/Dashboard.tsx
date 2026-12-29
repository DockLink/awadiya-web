import Link from "next/link";
import { addDays } from "@/lib/booking";
import { formatLkr } from "@/lib/format";
import type { BookingRow } from "@/components/admin/BookingCard";
import { ClassBookings } from "@/components/admin/dashboard/ClassBookings";
import { RetreatBookings } from "@/components/admin/dashboard/RetreatBookings";
import { Donations, type GiftRow } from "@/components/admin/dashboard/Donations";
import { SECTIONS, href, type Params, type SectionKey } from "@/components/admin/dashboard/params";
import { LoadError, fetchAll, headcount, plural, type Db } from "@/components/admin/dashboard/shared";

export type UpcomingRow = Pick<BookingRow, "kind" | "start_date" | "end_date" | "guests" | "status" | "total" | "currency">;

/** Bookings and gifts in one place: Ella classes, retreats, donations. Read by admins only (RLS). */
export async function Dashboard({ db, p, today }: { db: Db; p: Params; today: string }) {
  const [upcoming, gifts] = await Promise.all([
    fetchAll<UpcomingRow>((a, b) => db.from("bookings").select("id, kind, start_date, end_date, guests, status, total, currency").gte("end_date", today).order("id").range(a, b)),
    fetchAll<GiftRow>((a, b) =>
      db
        .from("donations")
        .select("id, campaign_id, amount_lkr, donors, received_on, donor_name, method, reference, confirmed, note, created_at")
        .order("received_on", { ascending: false })
        .order("created_at", { ascending: false })
        .order("id")
        .range(a, b),
    ),
  ]);
  if (upcoming.error) console.error("[admin] dashboard bookings load failed", upcoming.error);
  if (gifts.error) console.error("[admin] dashboard gifts load failed", gifts.error);

  const of = (kind: BookingRow["kind"]) => upcoming.rows.filter((b) => b.kind === kind);
  const classes = of("class");
  const retreats = of("retreat");
  const isNew = (rows: UpcomingRow[]) => rows.filter((b) => b.status === "new").length;
  const waiting = gifts.rows.filter((g) => !g.confirmed).length;
  const raised = gifts.rows.filter((g) => g.confirmed).reduce((n, g) => n + g.amount_lkr, 0);

  const cards: { key: SectionKey; main: string; todo: string }[] = [
    {
      key: "classes",
      main: upcoming.error ? "Couldn’t load" : `${plural(headcount(classes.filter((b) => b.start_date <= addDays(today, 6))), "guest")} in the next 7 days`,
      todo: isNew(classes) ? `${isNew(classes)} to confirm` : "",
    },
    {
      key: "retreats",
      main: upcoming.error ? "Couldn’t load" : `${plural(headcount(retreats), "guest")} on current and coming retreats`,
      todo: isNew(retreats) ? `${isNew(retreats)} to confirm` : "",
    },
    {
      key: "donations",
      main: gifts.error ? "Couldn’t load" : `${formatLkr(raised)} received`,
      todo: waiting ? `${waiting} to confirm` : "",
    },
  ];

  return (
    <div className="space-y-8">
      <nav aria-label="Dashboard sections" className="grid gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.key}
            href={href({ section: c.key })}
            aria-current={p.section === c.key ? "page" : undefined}
            className="group rounded-2xl bg-white p-5 text-forest ring-1 ring-forest/10 hover:ring-forest/30 aria-[current=page]:bg-forest aria-[current=page]:text-sand"
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-serif text-2xl">{SECTIONS[c.key].label}</span>
              {c.todo && <span className="rounded-full bg-clay px-2.5 py-0.5 text-xs font-medium text-white">{c.todo}</span>}
            </span>
            <span className="mt-1 block text-sm opacity-80">{c.main}</span>
          </Link>
        ))}
      </nav>

      {p.section === "donations" ? (
        gifts.error ? <LoadError what="the gifts" /> : <Donations db={db} p={p} today={today} gifts={gifts.rows} />
      ) : upcoming.error ? (
        <LoadError what="the bookings" />
      ) : p.section === "retreats" ? (
        <RetreatBookings db={db} p={p} today={today} upcoming={retreats} />
      ) : (
        <ClassBookings db={db} p={p} today={today} upcoming={classes} />
      )}
    </div>
  );
}
