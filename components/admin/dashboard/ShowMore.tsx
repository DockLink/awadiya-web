"use client";

import { Children, useState, type ReactNode } from "react";

/** A list that shows its first `limit` items, with a button to show the rest. */
export function ShowMore({ limit = 5, children }: { limit?: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const items = Children.toArray(children);
  const hidden = items.length - limit;
  return (
    <>
      <ul className="mt-3 space-y-2">{open || hidden <= 0 ? items : items.slice(0, limit)}</ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-3 w-full rounded-xl bg-white/70 px-4 py-2.5 text-sm font-medium text-forest ring-1 ring-forest/15 hover:bg-white hover:ring-forest/30"
        >
          {open ? "Show less" : `See ${hidden} more ${hidden === 1 ? "booking" : "bookings"}`}
        </button>
      )}
    </>
  );
}
