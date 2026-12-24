import "server-only";
import { site } from "@/data/site";
import { sendEmail } from "@/lib/mail";
import { adminClient } from "@/lib/supabase/admin";
import { markBookingPaid } from "@/lib/bookings";
import { createCheckout, getTransactionStatus, toAmount, type PayCurrency, type TxnStatus } from "@/lib/payments/onepay";

/**
 * Online card payments with OnePay, for bookings on /book (Ella classes and retreats) and for
 * gifts on /donate:
 *
 *   start   → row 'created' → OnePay checkout → guest pays on OnePay's page
 *   settle  ← return page (/book/return or /donate/return) and OnePay's callback both call it
 *
 * A payment counts as paid only when OnePay's status API says so for the transaction bound to
 * this row, with the same amount and currency. settle() is idempotent: the callback and the
 * return page may both run it, and only the first one to mark it paid records it and sends the emails.
 *
 * item_id says what was paid for: "class:…" / "retreat:…" (a booking) or "donation:<campaign id>".
 */

export type PaymentRow = {
  id: string;
  reference: string;
  item_id: string;
  description: string;
  summary: string;
  guests: number;
  amount: string;
  currency: string;
  name: string;
  phone: string;
  email: string;
  status: "created" | "paid" | "failed";
  provider_txn_id: string | null;
  paid_at: string | null;
};

const COLUMNS = "id, reference, item_id, description, summary, guests, amount, currency, name, phone, email, status, provider_txn_id, paid_at";

const DONATION_PREFIX = "donation:";
export const donationItemId = (campaignId: string) => `${DONATION_PREFIX}${campaignId}`;
export const isDonation = (p: Pick<PaymentRow, "item_id">) => p.item_id.startsWith(DONATION_PREFIX);

/** Where OnePay sends the guest back to. Must be public HTTPS (a tunnel when testing locally). */
export function returnUrl(path: "/book/return" | "/donate/return", reference: string) {
  const base = (process.env.ONEPAY_SITE_URL || site.url).replace(/\/+$/, "");
  return `${base}${path}?ref=${encodeURIComponent(reference)}`;
}

export async function startPayment(p: {
  reference: string;
  itemId: string;
  description: string;
  summary: string;
  guests: number;
  total: number;
  currency: PayCurrency;
  name: string;
  phone: string;
  email: string;
  returnPath: "/book/return" | "/donate/return";
}) {
  const db = adminClient();
  const amount = toAmount(p.total);
  const { data: row, error } = await db
    .from("online_payments")
    .insert({
      reference: p.reference,
      item_id: p.itemId,
      description: p.description,
      summary: p.summary,
      guests: p.guests,
      amount,
      currency: p.currency,
      name: p.name,
      phone: p.phone,
      email: p.email,
    })
    .select("id")
    .single();
  if (error || !row) throw new Error(`online_payments insert: ${error?.message}`);

  try {
    const checkout = await createCheckout({
      amount: p.total,
      currency: p.currency,
      reference: p.reference,
      name: p.name,
      email: p.email,
      phone: p.phone,
      returnUrl: returnUrl(p.returnPath, p.reference),
      additionalData: p.reference,
    });
    await db.from("online_payments").update({ provider_txn_id: checkout.txnId ?? null, raw_create: checkout.raw }).eq("id", row.id);
    return checkout.redirectUrl;
  } catch (err) {
    const raw = err && typeof err === "object" && "response" in err ? (err as { response: unknown }).response : { error: String(err) };
    await db.from("online_payments").update({ status: "failed", raw_create: raw }).eq("id", row.id);
    throw err;
  }
}

export async function logPaymentEvent(kind: string, payload: unknown) {
  try {
    const { error } = await adminClient().from("payment_events").insert({ kind, payload: payload ?? {} });
    if (error) console.error("[payments] could not log event", error.message);
  } catch (err) {
    console.error("[payments] could not log event", err);
  }
}

export async function findPayment(by: { reference?: string; txnId?: string }) {
  const db = adminClient();
  if (by.txnId) {
    const { data } = await db.from("online_payments").select(COLUMNS).eq("provider_txn_id", by.txnId).maybeSingle();
    if (data) return data as PaymentRow;
  }
  if (by.reference) {
    const { data } = await db.from("online_payments").select(COLUMNS).eq("reference", by.reference).maybeSingle();
    if (data) return data as PaymentRow;
  }
  return null;
}

export type SettleResult = "paid" | "unpaid" | "pending" | "mismatch" | "unavailable";

/**
 * Check one booking's payment with OnePay and mark it paid if OnePay confirms it.
 * `candidateTxnId` comes from the callback or the return URL: it is only used when the
 * booking has no transaction id of its own yet, and is always checked with OnePay.
 */
export async function settlePayment(payment: PaymentRow, candidateTxnId?: string, via = "return"): Promise<SettleResult> {
  if (payment.status === "paid") return "paid";
  if (payment.status === "failed") return "unpaid";
  const txnId = payment.provider_txn_id ?? candidateTxnId;
  if (!txnId) return "pending";

  const st: TxnStatus = await getTransactionStatus(txnId);
  const db = adminClient();
  await db.from("online_payments").update({ raw_status: st.raw }).eq("id", payment.id);

  if (st.kind === "unavailable") return "unavailable";
  if (st.kind === "not_found") return "mismatch";
  if (!st.paid) return "unpaid";
  if (st.amount !== payment.amount || (st.currency && st.currency !== payment.currency)) {
    console.error(`[payments] ${payment.reference}: OnePay says ${st.amount} ${st.currency}, booking is ${payment.amount} ${payment.currency}`);
    return "mismatch";
  }
  if (st.reference && st.reference !== payment.reference) {
    console.error(`[payments] ${payment.reference}: transaction ${txnId} belongs to ${st.reference}`);
    return "mismatch";
  }

  // Only the first caller flips it to paid (and sends the emails). The unique provider_txn_id
  // stops one OnePay payment from settling two bookings.
  const paidAt = new Date().toISOString();
  const { data: won, error } = await db
    .from("online_payments")
    .update({ status: "paid", paid_at: paidAt, provider_txn_id: txnId })
    .eq("id", payment.id)
    .neq("status", "paid")
    .select(COLUMNS);
  if (error) {
    console.error(`[payments] ${payment.reference}: could not mark paid`, error);
    return error.code === "23505" ? "mismatch" : "unavailable";
  }
  if (won?.length) {
    const paid = won[0] as PaymentRow;
    if (isDonation(paid)) {
      await recordOnlineDonation(paid, txnId);
      await sendDonationEmails(paid, txnId, via);
    } else {
      await markBookingPaid(payment.reference, paidAt);
      await sendPaidEmails(paid, txnId, via);
    }
  }
  return "paid";
}

/**
 * A paid online gift goes into `donations` (method "online", confirmed), so the campaign total
 * and the CMS Dashboard update by themselves. Only the caller that marked the payment paid gets
 * here, and the reference is checked first, so a gift is never counted twice.
 */
async function recordOnlineDonation(p: PaymentRow, txnId: string) {
  const db = adminClient();
  try {
    const { data: existing } = await db.from("donations").select("id").eq("reference", p.reference).maybeSingle();
    if (existing) return;
    const { error } = await db.from("donations").insert({
      campaign_id: p.item_id.slice(DONATION_PREFIX.length),
      amount_lkr: Math.round(Number(p.amount)),
      donors: 1,
      donor_name: p.name,
      method: "online",
      reference: p.reference,
      confirmed: true,
      note: `Paid online with OnePay (transaction ${txnId}). ${p.email} · ${p.phone}`.slice(0, 2000),
    });
    if (error) console.error(`[payments] ${p.reference} paid, but the gift could not be recorded`, error.message);
  } catch (err) {
    console.error(`[payments] ${p.reference} paid, but the gift could not be recorded`, err);
  }
}

const mailFrom = () => process.env.CONTACT_FROM_EMAIL || "Avadiya website <onboarding@resend.dev>";
const teamTo = () => process.env.CONTACT_TO_EMAIL || site.email;
const paidText = (p: PaymentRow) => `${p.currency} ${Number(p.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
const testTag = () => (process.env.ONEPAY_TEST_MODE === "1" ? "[TEST] " : "");

async function sendDonationEmails(p: PaymentRow, txnId: string, via: string) {
  if (!process.env.RESEND_API_KEY) {
    console.error(`[payments] gift ${p.reference} paid, but RESEND_API_KEY is not set: no emails sent.`);
    return;
  }
  const to = teamTo();
  const from = mailFrom();
  const paid = paidText(p);
  try {
    await sendEmail({
      from,
      to: [to],
      reply_to: p.email,
      subject: `${testTag()}Online gift ${p.reference}: ${paid} to ${p.description} – ${p.name}`,
      text: `${p.summary}\n\nPaid online: ${paid}\nOnePay transaction: ${txnId} (confirmed via ${via})\nReference: ${p.reference}\n\nAdded to the campaign total (CMS → Dashboard → Gifts).`,
    });
  } catch (err) {
    console.error("[payments] team email failed", err);
  }
  if (!process.env.CONTACT_FROM_EMAIL) return;
  try {
    await sendEmail({
      from,
      to: [p.email],
      reply_to: to,
      subject: `${testTag()}Thank you for your gift to ${p.description} (${p.reference})`,
      text: [
        `Hi ${p.name.split(" ")[0]},`,
        "",
        `Thank you! Your gift of ${paid} to "${p.description}" went through.`,
        "It has been added to the campaign total.",
        "",
        `Reference: ${p.reference}`,
        `Questions? WhatsApp us: ${site.phoneDisplay} (https://wa.me/${site.whatsapp}).`,
        "",
        "With gratitude,",
        "Avadiya",
      ].join("\n"),
    });
  } catch (err) {
    console.error("[payments] donor email failed", err);
  }
}

async function sendPaidEmails(p: PaymentRow, txnId: string, via: string) {
  if (!process.env.RESEND_API_KEY) {
    console.error(`[payments] ${p.reference} paid, but RESEND_API_KEY is not set: no emails sent.`);
    return;
  }
  const to = teamTo();
  const from = mailFrom();
  const paid = paidText(p);
  const test = testTag();
  try {
    await sendEmail({
      from,
      to: [to],
      reply_to: p.email,
      subject: `${test}PAID booking ${p.reference}: ${p.description} – ${p.name} (${p.guests})`,
      text: `${p.summary}\n\nPaid online: ${paid}\nOnePay transaction: ${txnId} (confirmed via ${via})\nReference: ${p.reference}`,
    });
  } catch (err) {
    console.error("[payments] team email failed", err);
  }
  if (!process.env.CONTACT_FROM_EMAIL) return;
  try {
    await sendEmail({
      from,
      to: [p.email],
      reply_to: to,
      subject: `${test}You're booked: ${p.description} (${p.reference})`,
      text: [
        `Hi ${p.name.split(" ")[0]},`,
        "",
        `Thank you! Your payment of ${paid} went through and your place is booked.`,
        "",
        p.summary,
        "",
        `Reference: ${p.reference}`,
        `Questions? WhatsApp us: ${site.phoneDisplay} (https://wa.me/${site.whatsapp}).`,
        "",
        "With warmth,",
        p.item_id.startsWith("retreat:") ? "Avadiya, Maligawila" : "Avadiya · 1 World Yoga Ella",
      ].join("\n"),
    });
  } catch (err) {
    console.error("[payments] guest email failed", err);
  }
}
