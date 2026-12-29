import "server-only";
import { headers } from "next/headers";

/**
 * The visitor's IP address, as Cloudflare saw it.
 *
 * Only CF-Connecting-IP is trusted: Cloudflare sets it on every request and overwrites any value
 * the visitor sends. X-Forwarded-For is not: a visitor can put any address in it, so a rate limit
 * keyed on it could be dodged by sending a new address each time.
 * Off Cloudflare (next dev) the other headers are used, so local testing still works.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const cf = h.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  if (process.env.NODE_ENV !== "production") {
    return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "local";
  }
  return "unknown";
}

/**
 * The key a rate limit counts against. IPv4 addresses are used as they are. IPv6 addresses are
 * grouped by their first 64 bits: one home or phone usually gets a whole /64 and can switch
 * between its addresses freely, so counting each address alone would be easy to dodge.
 */
export function ipKey(ip: string): string {
  const addr = ip.trim().toLowerCase().replace(/^\[|\]$/g, "").split("%")[0];
  if (!addr.includes(":")) return addr || "unknown";

  // IPv4 written as IPv6 (::ffff:1.2.3.4): count it as the IPv4 address.
  const mapped = addr.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped) return mapped[1];

  const halves = addr.split("::");
  if (halves.length > 2) return addr; // Not a valid address: count it as it is.
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - head.length - tail.length;
  if (missing < 0 || (halves.length === 1 && missing !== 0)) return addr;
  const groups = [...head, ...Array(missing).fill("0"), ...tail];
  if (!groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return addr;

  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}
