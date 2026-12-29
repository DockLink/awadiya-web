import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The Workers Rate Limiting binding set up in wrangler.jsonc ("ratelimits"). */
declare global {
  interface CloudflareEnv {
    FORM_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  }
}

/*
 * Two limits, and a request is refused if either one says so:
 *
 * 1. Shared (Cloudflare FORM_LIMITER): at most 5 requests a minute per key. Counted by Cloudflare
 *    for every copy of the site, so it can't be dodged by landing on a different server.
 *    Cloudflare only offers 10- or 60-second windows for this.
 * 2. Local (memory, this server copy only): at most 5 requests in 10 minutes per key. The same
 *    limit as before. It covers the longer window, as well as it can from one server copy.
 *
 * If the shared limiter can't be reached, the form still works (with only the local limit) and
 * the problem is logged: Turnstile and card payment still protect the booking and donation forms,
 * and real guests are never turned away because of a setup mistake.
 */

const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const MAX_KEYS = 5000;
const hits = new Map<string, number[]>();

/** true when this key has made more than 5 requests in 10 minutes (on this server copy). */
function memoryLimited(key: string, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.delete(key); // Re-insert so the Map stays ordered from least to most recently used.
  hits.set(key, recent);
  // Too many keys: drop the least recently used ones, never everyone's counts at once.
  while (hits.size > MAX_KEYS) {
    const oldest = hits.keys().next().value;
    if (oldest === undefined) break;
    hits.delete(oldest);
  }
  return recent.length > LIMIT;
}

let warnedMissing = false;

/** true when the shared limit is used up. null when the shared limiter isn't available. */
async function sharedLimited(key: string): Promise<boolean | null> {
  let limiter: CloudflareEnv["FORM_LIMITER"];
  try {
    limiter = (await getCloudflareContext({ async: true })).env.FORM_LIMITER;
  } catch {
    limiter = undefined; // Not running on Cloudflare Workers.
  }
  if (!limiter) {
    if (process.env.NODE_ENV === "production" && !warnedMissing) {
      warnedMissing = true;
      console.error("[rate-limit] the FORM_LIMITER binding is missing: only the per-server limit applies. Check wrangler.jsonc.");
    }
    return null;
  }
  try {
    const { success } = await limiter.limit({ key });
    return !success;
  } catch (err) {
    console.error("[rate-limit] the shared limiter failed: only the per-server limit applies.", err);
    return null;
  }
}

/**
 * true when this key has sent too many requests. Use a key like `booking:${ipKey(await clientIp())}`
 * (lib/client-ip.ts), never an address taken from X-Forwarded-For.
 */
export async function rateLimited(key: string): Promise<boolean> {
  const local = memoryLimited(key);
  const shared = await sharedLimited(key);
  return local || shared === true;
}
