import Link from "next/link";
import { BOOKING_STATUSES, STATUS_LABEL } from "@/lib/booking-status";
import { BookingCard, type BookingRow } from "@/components/admin/BookingCard";
import { inputCls } from "@/components/admin/fields";
import { href, type Params } from "@/components/admin/dashboard/params";
import { COLUMNS, Empty, LoadError, whatLabel, type Db } from "@/components/admin/dashboard/shared";

/** Every class booking or every retreat booking: newest first, by status, with search. */
export async function BookingList({ db, p, today, section }: { db: Db; p: Params; today: string; section: "classes" | "retreats" }) {
  let query = db
    .from("bookings")
    .select(COLUMNS)
    .eq("kind", section === "classes" ? "class" : "retreat")
    .order("created_at", { ascending: false })
    .limit(300);
  if (p.status !== "all") query = query.eq("status", p.status);
  if (!p.past) query = query.gte("end_date", today);
  if (p.q) query = query.or(`name.ilike.%${p.q}%,phone.ilike.%${p.q}%,email.ilike.%${p.q}%,reference.ilike.%${p.q}%`);
  const { data, error } = await query;
  if (error) return <LoadError what="bookings" />;
  const rows = (data ?? []) as BookingRow[];

  // Retreats are never paid by card on the site, so that filter is for classes only.
  const statuses = BOOKING_STATUSES.filter((s) => section === "classes" || s !== "awaiting_payment");
  const filters: { status: Params["status"]; label: string }[] = [{ status: "all", label: "All" }, ...statuses.map((s) => ({ status: s, label: STATUS_LABEL[s] }))];
  const other = section === "classes" ? "retreats" : "classes";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.status}
            href={href({ section, view: "list", status: f.status, q: p.q, past: p.past })}
            aria-current={p.status === f.status ? "true" : undefined}
            className="rounded-full bg-white px-3 py-1.5 text-sm text-forest ring-1 ring-forest/10 hover:ring-forest/30 aria-[current=true]:bg-forest aria-[current=true]:text-sand"
          >
            {f.label}
          </Link>
        ))}
      </div>
      <form action="/admin/dashboard" className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="view" value="list" />
        {p.status !== "all" && <input type="hidden" name="status" value={p.status} />}
        <div>
          <label htmlFor="q" className="block text-sm font-medium text-forest">
            Search name, phone, email or reference
          </label>
          <input key={p.q} id="q" name="q" type="search" defaultValue={p.q} className={`${inputCls} w-72`} />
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
        {p.q && (
          <>
            {" "}
            <Link href={href({ section: other, view: "list", q: p.q, past: p.past })} className="text-forest underline">
              Search {other === "retreats" ? "retreat" : "class"} bookings for “{p.q}”
            </Link>
          </>
        )}
      </p>
      {rows.length === 0 ? (
        <Empty>No bookings match.</Empty>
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
