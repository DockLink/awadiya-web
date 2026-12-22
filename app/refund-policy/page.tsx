import type { Metadata } from "next";
import { LegalLink, LegalPage, RefundTable } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Cancellation and refund terms for Avadiya yoga classes, multi-day retreats and one-day retreats in Sri Lanka.",
  alternates: { canonical: "/refund-policy" },
};

export default function Page() {
  return (
    <LegalPage title="Refund Policy" updated="21 December 2026" path="/refund-policy">
      <p>
        This policy applies to all bookings made through avadiya.com and its affiliated WhatsApp, Instagram, and
        partner-platform listings, covering 1 World Yoga daily classes, the Awakening Yoga Retreat, Avadiya Spiritual
        Retreat programs, and one-day retreats (including Wild Stillness).
      </p>

      <h2>1. Daily Yoga Classes &amp; Drop-ins (1 World Yoga, Ella)</h2>
      <RefundTable
        label="Refunds for daily yoga classes and drop-ins"
        rows={[
          ["12 hours or more before class", "Full refund, or move to another class, free of charge"],
          ["Under 12 hours, or no-show", "No refund"],
          ["We cancel the class (e.g. instructor unavailable)", "Full refund, or move to another class"],
        ]}
      />
      <p>
        Class packages (multi-visit passes) are non-refundable once the first class has been used, but unused sessions
        remain valid for 3 months from purchase.
      </p>

      <h2>2. Multi-Day Retreats (Awakening Yoga Retreat, Avadiya Spiritual Retreat)</h2>
      <p>
        A deposit (or full payment, as specified at booking) is required to confirm a retreat space, since
        accommodation, meals, and transport are committed on your behalf in advance.
      </p>
      <RefundTable
        label="Refunds for multi-day retreats"
        rows={[
          [
            "14 days or more before arrival",
            "Full refund, less any non-recoverable third-party costs already paid on your behalf (e.g. transport bookings)",
          ],
          ["7–13 days before arrival", "50% refund, or move to another retreat date within 6 months"],
          ["Under 7 days, or no-show", "No refund"],
          ["We cancel (e.g. minimum numbers not met, instructor unavailable)", "Full refund, or move to another date"],
        ]}
      />

      <h2>3. One-Day Retreats (e.g. Wild Stillness)</h2>
      <RefundTable
        label="Refunds for one-day retreats"
        rows={[
          ["72 hours (3 days) or more before the retreat", "Full refund, or move to another date"],
          ["24–72 hours before", "50% refund, or move to another date"],
          ["Under 24 hours, or no-show", "No refund"],
          ["We cancel (e.g. minimum of 3 guests not met)", "Full refund, or move to another date"],
        ]}
      />

      <h2>4. How Refunds Are Paid</h2>
      <p>
        Approved refunds are returned to the original payment method used at checkout (via OnePay) within 7–14 business
        days. If you paid by bank transfer or cash, refunds are made by bank transfer to the account you provide.
      </p>

      <h2>5. Weather &amp; Conditions</h2>
      <p>
        Classes and retreats generally proceed as scheduled in rain or changing weather (e.g. classes move under cover
        at the shala; river or outdoor activities are adjusted for safety). Weather alone is not grounds for a refund
        unless Avadiya determines the activity cannot safely proceed, in which case we will offer a full refund or a new
        date.
      </p>

      <h2>6. How to Request a Refund</h2>
      <p>
        Contact us by WhatsApp or email (see <LegalLink href="/contact-details">Contact Details</LegalLink>) with your
        booking name and date. We aim to confirm every refund request within 2 business days.
      </p>
    </LegalPage>
  );
}
