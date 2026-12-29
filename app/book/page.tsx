import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllBookables } from "@/lib/booking-catalog";
import { onepayConfigured } from "@/lib/payments/onepay";
import { turnstileSiteKey } from "@/lib/turnstile";
import { Container } from "@/components/ui/Section";
import { BookingCheckout } from "@/components/booking/BookingCheckout";

export const metadata: Metadata = {
  title: "Book your place",
  description: "Book a place on an Avadiya retreat or a yoga class in Ella: pay securely by card and your place is booked straight away.",
  alternates: { canonical: "/book" },
  robots: { index: false, follow: true },
};

function CheckoutFallback() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14" aria-busy="true">
      <div className="space-y-4">
        <div className="h-7 w-72 animate-pulse rounded-full bg-stone" />
        <div className="h-10 w-96 max-w-full animate-pulse rounded-lg bg-stone" />
        <div className="h-64 animate-pulse rounded-2xl bg-stone/70" />
      </div>
      <div className="h-96 animate-pulse rounded-2xl bg-stone/70" />
    </div>
  );
}

export default async function Page() {
  const items = await getAllBookables();
  const onlinePay = onepayConfigured();
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <Container>
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-moss">Book with Avadiya</p>
        <h1 className="mt-3 text-5xl leading-[1.05] sm:text-6xl">Hold your place</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          {onlinePay
            ? "Three short steps. Pay by card and your place is booked straight away."
            : "Card payment is not available right now: choose your booking and send it to us on WhatsApp."}
        </p>
        <div className="mt-12">
          <Suspense fallback={<CheckoutFallback />}>
            <BookingCheckout items={items} onlinePay={onlinePay} turnstileSiteKey={turnstileSiteKey()} />
          </Suspense>
        </div>
      </Container>
    </div>
  );
}
