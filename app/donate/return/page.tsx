import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/ui/Section";
import { Check, WhatsAppIcon } from "@/components/ui/Icons";
import { waLink } from "@/lib/whatsapp";
import { findPayment, isDonation, logPaymentEvent, settlePayment, type SettleResult } from "@/lib/payments/online-payments";

export const metadata: Metadata = {
  title: "Your gift",
  robots: { index: false, follow: false },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 200);

/**
 * Where OnePay sends a donor after paying: /donate/return?ref=AV-D-…, plus OnePay's own
 * parameters. Nothing in the URL is trusted: the payment is checked with OnePay's status API,
 * and the gift is added to the campaign total only then (lib/payments/online-payments.ts).
 */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const q = await searchParams;
  const reference = one(q.ref) ?? one(q.merchant_transaction_id);
  const txnFromUrl = one(q.onepay_transaction_id) ?? one(q.transaction_id);
  await logPaymentEvent("return", q);

  const found = reference ? await findPayment({ reference }) : null;
  const payment = found && isDonation(found) ? found : null;
  let result: SettleResult | "unknown" = "unknown";
  if (payment) {
    try {
      result = await settlePayment(payment, txnFromUrl, "return page");
    } catch (err) {
      console.error("[payments] donate return page check failed", err);
      result = "unavailable";
    }
  }

  const ref = payment?.reference ?? reference;
  const amount = payment ? `${payment.currency} ${Number(payment.amount).toLocaleString("en-US")}` : "";
  const wa = waLink(`Hi, about my gift${ref ? ` ${ref}` : ""}: `);

  const view = {
    paid: {
      title: `Thank you${payment ? `, ${payment.name.split(" ")[0]}` : ""}`,
      text: payment ? `Your gift of ${amount} to “${payment.description}” went through and has been added to the campaign total. We've emailed a receipt to ${payment.email}.` : "Your gift went through.",
      ok: true,
    },
    pending: { title: "We're checking your payment", text: "This can take a minute. Refresh this page shortly; we'll also email you once it's confirmed.", ok: false },
    unavailable: { title: "We're checking your payment", text: "We couldn't reach the payment service just now. Refresh this page in a minute. If you were charged, your gift is safe: message us with your reference.", ok: false },
    unpaid: { title: "Your payment didn't go through", text: "Nothing was given, and if your card was charged it will be reversed. You can try again, or give by bank transfer.", ok: false },
    mismatch: { title: "We couldn't confirm this payment", text: "Something didn't match on our side. Please message us with your reference and we'll sort it out.", ok: false },
    unknown: { title: "We couldn't find that gift", text: "The link looks incomplete. If you paid, message us and we'll find it.", ok: false },
  }[result];

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <Container>
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center ring-1 ring-forest/10 sm:p-12">
          {view.ok && (
            <span className="mx-auto mb-6 inline-flex size-14 items-center justify-center rounded-full bg-moss/15 text-moss">
              <Check className="size-7" />
            </span>
          )}
          <h1 className="text-4xl sm:text-5xl">{view.title}</h1>
          <p className="mt-4 text-lg text-muted">{view.text}</p>
          {ref && (
            <p className="mt-6 inline-flex rounded-full bg-stone px-4 py-2 text-sm text-forest">
              Your reference: <span className="ml-1.5 font-semibold tracking-wider">{ref}</span>
            </p>
          )}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/donate#campaigns" className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 font-medium text-white hover:bg-clay-dark">
              {result === "unpaid" || result === "unknown" ? "Try again" : "See the campaigns"}
            </Link>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-medium text-white hover:bg-whatsapp-dark">
              <WhatsAppIcon /> Message us
            </a>
          </div>
        </div>
      </Container>
    </div>
  );
}
