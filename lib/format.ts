const TZ = "Asia/Colombo";

/** "17–20 Dec 2026", or "29 Dec 2026 – 2 Jan 2027" across months/years. */
export function formatDateRange(start: string, end: string): string {
  const s = new Date(`${start}T00:00:00+05:30`);
  const e = new Date(`${end}T00:00:00+05:30`);
  const part = (d: Date, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...o }).format(d);
  const sameYear = part(s, { year: "numeric" }) === part(e, { year: "numeric" });
  const sameMonth = sameYear && part(s, { month: "short" }) === part(e, { month: "short" });
  if (sameMonth) return `${part(s, { day: "numeric" })}–${part(e, { day: "numeric", month: "short", year: "numeric" })}`;
  if (sameYear) return `${part(s, { day: "numeric", month: "short" })} – ${part(e, { day: "numeric", month: "short", year: "numeric" })}`;
  return `${part(s, { day: "numeric", month: "short", year: "numeric" })} – ${part(e, { day: "numeric", month: "short", year: "numeric" })}`;
}

/** Number of days in an inclusive date range. */
export function dayCount(start: string, end: string): number {
  const ms = Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`);
  return Math.round(ms / 86_400_000) + 1;
}

/** Today's date in Sri Lanka as YYYY-MM-DD. */
export function todayInSriLanka(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

export const formatLkr = (n: number) => `LKR ${n.toLocaleString("en-US")}`;
export const formatUsd = (n: number) => `USD ${n.toLocaleString("en-US")}`;
/** "USD 250" or "LKR 25,000": a price in the currency it was set in. */
export const formatPrice = (n: number, currency: string) => `${currency} ${n.toLocaleString("en-US")}`;
