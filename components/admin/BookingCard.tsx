"use client";

import { useState, useTransition } from "react";
import { saveBookingNote, setBookingStatus } from "@/app/admin/dashboard/actions";
import { ACTION_LABEL, NEXT_STATUSES, STATUS_LABEL, type BookingStatus } from "@/lib/booking-status";
import { inputCls } from "@/components/admin/fields";

export type BookingRow = {
  id: string;
  reference: string;
  kind: "class" | "retreat";
  item_id: string;
  title: string;
  start_date: string;
  end_date: string;
  start_time: string | null;
  duration_min: number | null;
  guests: number;
  unit_price: number;
  total: number;
  currency: "LKR" | "USD";
  name: string;
  phone: string;
  email: string;
  experience: string;
  message: string;
  payment: "later" | "online";
  status: BookingStatus;
  admin_note: string;
  paid_at: string | null;
  created_at: string;
};

const PILL: Record<BookingStatus, string> = {
  awaiting_payment: "bg-stone text-muted",
  new: "bg-clay/15 text-clay-dark",
  confirmed: "bg-forest/10 text-forest",
  paid: "bg-forest text-sand",
  cancelled: "bg-stone text-muted line-through",
};

export function StatusPill({ status }: { status: BookingStatus }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${PILL[status]}`}>{STATUS_LABEL[status]}</span>;
}

/** wa.me needs the number with its country code and digits only. Local Sri Lankan numbers start with 0. */
function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return `94${digits.slice(1)}`;
  return digits;
}

const money = (n: number, currency: string) => `${currency} ${n.toLocaleString("en-US")}`;
const booked = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

/** One booking, with the team's actions. `showWhat` adds the class and day (lists that mix classes). */
export function BookingCard({ b, showWhat = false, whatLabel }: { b: BookingRow; showWhat?: boolean; whatLabel?: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(b.admin_note);
  const dim = b.status === "cancelled" || b.status === "awaiting_payment";
  const first = b.name.split(" ")[0] || b.name;
  const wa = `https://wa.me/${waNumber(b.phone)}?text=${encodeURIComponent(`Hi ${first}, this is Avadiya about your booking ${b.reference} (${whatLabel ?? b.title}). `)}`;

  const change = (status: BookingStatus) => {
    if (status === "cancelled" && !window.confirm(`Cancel ${b.name}'s booking (${b.reference})?${b.status === "paid" ? " Any refund is done separately." : ""}`)) return;
    setError("");
    start(async () => {
      const r = await setBookingStatus(b.id, status);
      if (!r.ok) setError(r.error);
    });
  };
  const saveNote = () => {
    setError("");
    start(async () => {
      const r = await saveBookingNote(b.id, note);
      if (r.ok) setEditing(false);
      else setError(r.error);
    });
  };

  return (
    <li className={`rounded-xl bg-white p-4 ring-1 ring-forest/10 ${dim ? "opacity-70" : ""}`} aria-busy={pending || undefined}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="font-medium text-ink">
            {b.name} <span className="font-normal text-muted">· {b.guests} {b.guests === 1 ? "guest" : "guests"}</span>
          </p>
          {showWhat && <p className="text-sm text-forest">{whatLabel ?? b.title}</p>}
          <p className="mt-0.5 text-xs text-muted">
            {b.reference} · {money(b.total, b.currency)} · {b.payment === "online" ? "Card (OnePay)" : "Pay later"} · booked {booked(b.created_at)}
          </p>
        </div>
        <span className="flex flex-wrap items-center gap-1.5">
          {b.payment === "later" && (b.status === "new" || b.status === "confirmed") && (
            <span className="inline-flex shrink-0 items-center rounded-full bg-clay/15 px-2.5 py-0.5 text-xs font-medium text-clay-dark">Payment pending</span>
          )}
          <StatusPill status={b.status} />
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className="text-forest hover:underline">
          {b.phone}
        </a>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="font-medium text-forest hover:underline">
          WhatsApp ↗
        </a>
        {b.email && (
          <a href={`mailto:${b.email}?subject=${encodeURIComponent(`Your booking ${b.reference}`)}`} className="break-all text-forest hover:underline">
            {b.email}
          </a>
        )}
      </div>

      {(b.experience || b.message) && (
        <div className="mt-2 space-y-1 text-sm text-ink/80">
          {b.experience && <p>Yoga experience: {b.experience}</p>}
          {b.message && <p className="whitespace-pre-line rounded-lg bg-sand px-3 py-2">{b.message}</p>}
        </div>
      )}

      {editing ? (
        <div className="mt-3">
          <label className="block text-xs font-medium text-forest" htmlFor={`note-${b.id}`}>
            Team note (the guest never sees it)
          </label>
          <textarea id={`note-${b.id}`} rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} />
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={saveNote} disabled={pending} className="rounded-full bg-forest px-3 py-1 text-sm font-medium text-sand disabled:opacity-50">
              Save note
            </button>
            <button
              type="button"
              onClick={() => {
                setNote(b.admin_note);
                setEditing(false);
              }}
              className="rounded-full px-3 py-1 text-sm text-muted hover:bg-stone"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        b.admin_note && <p className="mt-2 whitespace-pre-line text-sm italic text-muted">Note: {b.admin_note}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {NEXT_STATUSES[b.status].map((s) => (
          <button
            key={s}
            type="button"
            disabled={pending}
            onClick={() => change(s)}
            className={
              s === "cancelled"
                ? "rounded-full px-3 py-1 text-sm font-medium text-clay-dark hover:bg-clay/10 disabled:opacity-50"
                : "rounded-full border border-forest/20 px-3 py-1 text-sm font-medium text-forest hover:bg-sand disabled:opacity-50"
            }
          >
            {ACTION_LABEL[s]}
          </button>
        ))}
        {!editing && (
          <button type="button" onClick={() => setEditing(true)} className="rounded-full px-3 py-1 text-sm text-muted hover:bg-stone">
            {b.admin_note ? "Edit note" : "Add note"}
          </button>
        )}
        {pending && <span className="text-xs text-muted">Saving…</span>}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-clay-dark">
          {error}
        </p>
      )}
    </li>
  );
}
