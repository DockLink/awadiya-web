"use client";

import { useRef, useState, useTransition } from "react";
import { createClassBooking, type NewBookingField, type NewBookingResult } from "@/app/admin/dashboard/actions";
import { classRunsOn, formatDay, formatMoney, placesLeft, type Bookable } from "@/lib/booking";
import { inputCls } from "@/components/admin/fields";

/** What the form needs to know about each class (no photos). */
export type ClassOption = Pick<Bookable, "id" | "title" | "price" | "currency" | "unit" | "dates"> & { label: string };

/**
 * Dashboard → Ella classes → "New booking": the team books a class for a guest who pays at the
 * shala on the day. Saved as confirmed with payment pending; it takes its places straight away.
 */
export function NewClassBooking({ classes, defaultItem, defaultDate, today }: { classes: ClassOption[]; defaultItem: string; defaultDate: string; today: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<NewBookingResult | null>(null);
  const [itemId, setItemId] = useState(classes.some((c) => c.id === defaultItem) ? defaultItem : "");
  const [date, setDate] = useState(defaultDate >= today ? defaultDate : today);
  const [guests, setGuests] = useState(1);
  const form = useRef<HTMLFormElement>(null);

  const item = classes.find((c) => c.id === itemId);
  // Special classes run on one date only: use it.
  const day = item?.dates.mode === "weekly" && item.dates.on ? item.dates.on : date;
  const runs = item ? classRunsOn(item, day) : false;
  const left = item && runs ? placesLeft(item, day) : null;
  const errors = result && !result.ok ? (result.errors ?? {}) : {};
  const err = (f: NewBookingField) => errors[f];

  const submit = (fd: FormData) => {
    fd.set("date", day);
    start(async () => {
      const r = await createClassBooking(fd);
      setResult(r);
      if (r.ok) {
        form.current?.reset();
        setGuests(1);
      }
    });
  };

  if (!open) {
    return (
      <div className="space-y-3">
        <button type="button" onClick={() => { setOpen(true); setResult(null); }} className="rounded-full bg-forest px-4 py-2.5 text-sm font-medium text-sand">
          + New booking (pay at the class)
        </button>
        {result?.ok && <Done r={result} />}
      </div>
    );
  }

  return (
    <section aria-labelledby="new-booking" className="rounded-2xl bg-white p-5 ring-1 ring-forest/10 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="new-booking" className="font-serif text-2xl text-forest">New class booking</h2>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted hover:underline">
          Close
        </button>
      </div>
      <p className="mt-1 text-sm text-muted">For a guest who will pay at the shala on the day. Their place is reserved now, and the booking shows “Payment pending” until you mark it paid.</p>

      {result?.ok && <Done r={result} />}
      {result && !result.ok && result.error && (
        <p role="alert" className="mt-4 rounded-xl bg-clay/10 px-4 py-3 text-sm font-medium text-clay-dark">
          {result.error}
        </p>
      )}

      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          submit(new FormData(e.currentTarget));
        }}
        className="mt-5 grid gap-4 sm:grid-cols-2" aria-busy={pending || undefined}>
        <Field label="Class" error={err("item")} htmlFor="nb-item" wide>
          <select id="nb-item" name="item" required value={itemId} onChange={(e) => setItemId(e.target.value)} aria-invalid={!!err("item") || undefined} className={inputCls}>
            <option value="">Choose a class…</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} · {c.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Day"
          error={err("date") ?? (item && !runs ? `${item.title} doesn’t run on ${formatDay(day)}.` : undefined)}
          help={item && runs ? (left == null ? formatDay(day, { weekday: "long", day: "numeric", month: "long" }) : `${formatDay(day, { weekday: "long", day: "numeric", month: "long" })} · ${left} ${left === 1 ? "place" : "places"} left`) : undefined}
          htmlFor="nb-date"
        >
          <input
            id="nb-date"
            type="date"
            min={today}
            required
            value={day}
            disabled={item?.dates.mode === "weekly" && !!item.dates.on}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={!!err("date") || undefined}
            className={inputCls}
          />
        </Field>

        <Field
          label="Guests"
          error={err("guests") ?? (left != null && guests > left ? `Only ${left} ${left === 1 ? "place" : "places"} left.` : undefined)}
          help={item ? `To pay at the class: ${formatMoney(item.price * (guests || 0), item.currency)}` : undefined}
          htmlFor="nb-guests"
        >
          <input
            id="nb-guests"
            name="guests"
            type="number"
            min={1}
            max={50}
            required
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            onWheel={(e) => e.currentTarget.blur()}
            aria-invalid={!!err("guests") || undefined}
            className={inputCls}
          />
        </Field>

        <Field label="Guest name" error={err("name")} htmlFor="nb-name">
          <input id="nb-name" name="name" required maxLength={100} autoComplete="off" aria-invalid={!!err("name") || undefined} className={inputCls} />
        </Field>
        <Field label="Phone / WhatsApp" error={err("phone")} help="With the country code, e.g. +44 7700 900123" htmlFor="nb-phone">
          <input id="nb-phone" name="phone" type="tel" required maxLength={40} autoComplete="off" aria-invalid={!!err("phone") || undefined} className={inputCls} />
        </Field>
        <Field label="Email" error={err("email")} htmlFor="nb-email" wide>
          <input id="nb-email" name="email" type="email" maxLength={200} autoComplete="off" aria-invalid={!!err("email") || undefined} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
          <input type="checkbox" name="send_email" value="1" defaultChecked className="size-4 accent-forest" /> Email the guest that their place is reserved and payment is due at the class
        </label>
        <Field label="Team note (optional, the guest never sees it)" error={err("note")} htmlFor="nb-note" wide>
          <textarea id="nb-note" name="note" rows={2} maxLength={1800} className={inputCls} />
        </Field>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={pending} className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-sand disabled:opacity-50">
            {pending ? "Booking…" : "Book and reserve the place"}
          </button>
        </div>
      </form>
    </section>
  );
}

function Done({ r }: { r: Extract<NewBookingResult, { ok: true }> }) {
  return (
    <p role="status" className="mt-4 rounded-xl bg-forest/10 px-4 py-3 text-sm text-forest">
      Booked {r.name} ({r.reference}), payment pending.{" "}
      {r.email ? (r.emailed ? `Email sent to ${r.email}.` : `The email to ${r.email} couldn’t be sent: please let them know on WhatsApp.`) : "No email sent."}
    </p>
  );
}

function Field({ label, error, help, htmlFor, wide, children }: { label: string; error?: string; help?: string; htmlFor: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-forest">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1 text-xs font-medium text-clay-dark">
          {error}
        </p>
      ) : (
        help && <p className="mt-1 text-xs text-muted">{help}</p>
      )}
    </div>
  );
}
