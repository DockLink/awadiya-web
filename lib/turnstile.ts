import "server-only";

/**
 * Cloudflare Turnstile: the bot check on the booking form (https://developers.cloudflare.com/turnstile/).
 * The browser gets a one-time token from the widget; the Server Action asks Cloudflare whether it is real.
 *
 * TURNSTILE_SITE_KEY (public, shown to the browser) and TURNSTILE_SECRET_KEY (server only) come from
 * the Cloudflare dashboard → Turnstile. With neither set, the check is off (local development).
 * With only one set, every booking is refused, so a half-done setup is noticed straight away.
 */
export const turnstileSiteKey = () => process.env.TURNSTILE_SITE_KEY || null;

export type TurnstileResult = "ok" | "failed" | "unavailable";

export async function verifyTurnstile(token: FormDataEntryValue | null, ip: string, action: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const siteKey = process.env.TURNSTILE_SITE_KEY;
  if (!secret && !siteKey) return "ok";
  if (!secret || !siteKey) {
    console.error("[turnstile] set both TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY, or neither.");
    return "unavailable";
  }
  if (typeof token !== "string" || !token || token.length > 2048) return "failed";

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean; action?: string; "error-codes"?: string[] };
    if (!data.success) {
      console.warn("[turnstile] token refused", data["error-codes"]);
      return "failed";
    }
    // A token made for another form on the site can't be reused here.
    if (data.action && data.action !== action) return "failed";
    return "ok";
  } catch (err) {
    console.error("[turnstile] could not reach Cloudflare", err);
    return "unavailable";
  }
}
