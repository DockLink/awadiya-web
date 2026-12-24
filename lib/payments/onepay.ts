import "server-only";

/**
 * OnePay (onepay.lk) v3 Checkout Link API, server side only.
 *
 * Sandbox and live use the same host: the App ID / App Token / Hash Salt of a "development"
 * app (OnePay portal → Developer Configurations → IPG Apps) make it a test payment.
 *
 * Docs: https://docs.onepay.lk/api-documentation/payment-api. Where the docs are silent
 * (response shapes), this follows OnePay's own PHP SDK and WooCommerce plugin, and tries
 * the alternatives so a small difference doesn't break checkout.
 */

const BASE = "https://api.onepay.lk/v3";

const env = () => ({
  appId: process.env.ONEPAY_APP_ID?.trim() ?? "",
  appToken: process.env.ONEPAY_APP_TOKEN?.trim() ?? "",
  hashSalt: process.env.ONEPAY_HASH_SALT?.trim() ?? "",
});

/** true when all three OnePay credentials are set (and online payment can be offered). */
export function onepayConfigured() {
  const { appId, appToken, hashSalt } = env();
  return Boolean(appId && appToken && hashSalt && process.env.SUPABASE_SECRET_KEY);
}

/** 7000 → "7000.00": the exact text that is both hashed and sent. */
export const toAmount = (n: number) => n.toFixed(2);

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** E.164 as OnePay wants it: "+94771234567". Local Sri Lankan numbers ("077…") get +94. */
export function toE164(phone: string) {
  const t = phone.trim();
  const digits = t.replace(/\D/g, "");
  if (t.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+94${digits.slice(1)}`;
  if (digits.length === 9) return `+94${digits}`;
  return `+${digits}`;
}

/** "Anna Maria Silva" → ["Anna", "Maria Silva"]. One word → used for both (OnePay requires both). */
export function splitName(name: string): [string, string] {
  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? "";
  return [first, parts.slice(1).join(" ") || first];
}

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});
const str = (v: unknown) => (typeof v === "string" && v ? v : typeof v === "number" ? String(v) : undefined);

async function post(path: string, body: Json) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { Authorization: env().appToken, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  const text = await res.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { body: text.slice(0, 2000) };
  }
  return { status: res.status, ok: res.ok, json: obj(json) };
}

export class OnePayError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly response: Json,
  ) {
    super(message);
  }
}

export type PayCurrency = "LKR" | "USD";

export type CheckoutInput = {
  amount: number;
  /** LKR, or USD when it is enabled on the OnePay merchant account (settled in LKR). */
  currency: PayCurrency;
  reference: string;
  name: string;
  email: string;
  phone: string;
  returnUrl: string;
  additionalData?: string;
};

/** Create a hosted checkout. Returns where to send the guest and OnePay's transaction id (when given). */
export async function createCheckout(p: CheckoutInput) {
  const { appId, hashSalt } = env();
  const amount = toAmount(p.amount);
  const currency = p.currency;
  const [first, last] = splitName(p.name);
  const res = await post("/checkout/link/", {
    app_id: appId,
    amount,
    currency,
    hash: await sha256Hex(appId + currency + amount + hashSalt),
    reference: p.reference,
    customer_first_name: first,
    customer_last_name: last,
    customer_phone_number: toE164(p.phone),
    customer_email: p.email,
    transaction_redirect_url: p.returnUrl,
    ...(p.additionalData ? { additionalData: p.additionalData } : {}),
  });
  if (!res.ok) throw new OnePayError(`OnePay checkout ${res.status}`, res.status, res.json);

  const data = obj(res.json.data);
  const redirectUrl = str(obj(data.gateway).redirect_url) ?? str(data.redirect_url) ?? str(res.json.redirect_url);
  const txnId =
    str(data.ipg_transaction_id) ?? str(data.onepay_transaction_id) ?? str(res.json.ipg_transaction_id) ?? str(res.json.onepay_transaction_id);
  if (!redirectUrl || !/^https:\/\//.test(redirectUrl)) throw new OnePayError("OnePay checkout: no redirect_url in the response", res.status, res.json);
  return { amount, currency, redirectUrl, txnId, raw: res.json };
}

export type TxnStatus =
  | { kind: "found"; paid: boolean; amount?: string; currency?: string; reference?: string; raw: Json }
  | { kind: "not_found"; raw: Json }
  | { kind: "unavailable"; raw: Json };

/** Ask OnePay what happened to a transaction. The only source the site trusts for "paid". */
export async function getTransactionStatus(txnId: string): Promise<TxnStatus> {
  let res;
  try {
    res = await post("/transaction/status/", { app_id: env().appId, onepay_transaction_id: txnId });
  } catch (err) {
    return { kind: "unavailable", raw: { error: String(err) } };
  }
  if (res.status === 404) return { kind: "not_found", raw: res.json };
  if (!res.ok) return { kind: "unavailable", raw: { http: res.status, ...res.json } };
  const d = Object.keys(obj(res.json.data)).length ? obj(res.json.data) : res.json;
  const s = d.status;
  const amount = d.amount != null && !Number.isNaN(Number(d.amount)) ? toAmount(Number(d.amount)) : undefined;
  return {
    kind: "found",
    paid: s === true || s === 1 || s === "1" || s === "true" || s === "SUCCESS",
    amount,
    currency: str(d.currency)?.toUpperCase(),
    reference: str(d.reference) ?? str(d.merchant_transaction_id),
    raw: res.json,
  };
}
