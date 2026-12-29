import Link from "next/link";
import type { requireAdmin } from "@/lib/admin/auth";
import { formatDay } from "@/lib/booking";
import { COUNTED } from "@/lib/booking-status";
import { formatTimeRange } from "@/lib/class-time";
import { formatDateRange } from "@/lib/format";
import { BookingCard, type BookingRow } from "@/components/admin/BookingCard";
import { ShowMore } from "@/components/admin/dashboard/ShowMore";

export type Db = Awaited<ReturnType<typeof requireAdmin>>["db"];

export const COLUMNS =
  "id, reference, kind, item_id, title, start_date, end_date, start_time, duration_min, guests, unit_price, total, currency, name, phone, email, experience, message, payment, status, admin_note, paid_at, created_at";

const PAGE = 1000;

/** Every matching row. Supabase returns at most 1,000 at a time, which would make totals wrong. */
export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) return { rows, error };
    const batch = (data ?? []) as T[];
    rows.push(...batch);
    if (batch.length < PAGE) return { rows, error: null };
  }
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
export const counted = (b: Pick<BookingRow, "status">) => COUNTED.includes(b.status);
export const headcount = (rows: Pick<BookingRow, "status" | "guests">[]) => rows.filter(counted).reduce((n, b) => n + b.guests, 0);
export const longDay = (iso: string) => formatDay(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** "Vinyasa · Mon 21 Dec, 9:00 – 10:30 am" or "Awakening Retreat · 17–20 Dec 2026" */
export function whatLabel(b: BookingRow) {
  if (b.kind === "retreat") return `${b.title} · ${formatDateRange(b.start_date, b.end_date)}`;
  const time = b.start_time ? `, ${formatTimeRange(b.start_time, b.duration_min ?? 60)}` : "";
  return `${b.title} · ${formatDay(b.start_date)}${time}`;
}

export function Tiles({ children }: { children: React.ReactNode }) {
  return <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</dl>;
}

export function Tile({ label, value, href: to, accent = false }: { label: string; value: number | string; href: string; accent?: boolean }) {
  return (
    <Link href={to} className={`rounded-2xl p-4 ring-1 hover:ring-forest/30 ${accent ? "bg-clay/10 ring-clay/30" : "bg-white ring-forest/10"}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`mt-1 font-serif ${typeof value === "number" ? "text-4xl" : "text-2xl sm:text-3xl"} ${accent ? "text-clay-dark" : "text-forest"}`}>{value}</dd>
    </Link>
  );
}

export function ViewTabs({ label, tabs }: { label: string; tabs: { label: string; href: string; current: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <Link
          key={t.label}
          href={t.href}
          aria-current={t.current ? "page" : undefined}
          className="rounded-full px-4 py-2 text-sm font-medium text-forest ring-1 ring-forest/15 hover:bg-white aria-[current=page]:bg-forest aria-[current=page]:text-sand aria-[current=page]:ring-forest"
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function LoadError({ what }: { what: string }) {
  return (
    <p role="alert" className="rounded-2xl bg-clay/10 p-6 text-clay-dark">
      Couldn&rsquo;t load {what}. Please reload the page.
    </p>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-white p-6 text-muted ring-1 ring-forest/10">{children}</p>;
}

/** Counted bookings first (by when they were made), then cancelled and unfinished ones. */
function sortForGroup(rows: BookingRow[]) {
  return [...rows].sort((a, b) => Number(counted(b)) - Number(counted(a)) || a.created_at.localeCompare(b.created_at));
}

/** A class on one day, or a retreat: headcount and its bookings. */
export function Group({ title, sub, extra, rows }: { title: string; sub?: string; extra?: string; rows: BookingRow[] }) {
  const guests = headcount(rows);
  const paid = rows.filter((b) => b.status === "paid").reduce((n, b) => n + b.guests, 0);
  const others = rows.length - rows.filter(counted).length;
  return (
    <section className="rounded-2xl bg-stone/50 p-4 ring-1 ring-forest/10 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h3 className="font-serif text-2xl text-forest">{title}</h3>
          {sub && <p className="text-sm text-muted">{sub}</p>}
          {extra && <p className="text-sm text-muted">{extra}</p>}
        </div>
        <p className="text-sm text-ink">
          <strong className="text-lg text-forest">{guests}</strong> {guests === 1 ? "guest" : "guests"}
          {paid > 0 && <span className="text-muted"> · {paid} paid</span>}
          {others > 0 && <span className="text-muted"> · {others} not counted</span>}
        </p>
      </div>
      {rows.length ? (
        <ShowMore limit={5}>
          {sortForGroup(rows).map((b) => (
            <BookingCard key={b.id} b={b} whatLabel={whatLabel(b)} />
          ))}
        </ShowMore>
      ) : (
        <p className="mt-2 text-sm text-muted">No bookings yet.</p>
      )}
    </section>
  );
}
