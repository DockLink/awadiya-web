import type { Metadata } from "next";
import { LegalLink, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Return Policy",
  description: "How returns work at Avadiya: classes and retreats are services covered by our Refund Policy, plus terms for any merchandise.",
  alternates: { canonical: "/return-policy" },
};

export default function Page() {
  return (
    <LegalPage title="Return Policy" updated="21 December 2026" path="/return-policy">
      <p>
        Avadiya / 1 World Yoga sells yoga classes, retreats, and wellness experiences — we do not currently sell physical
        products through avadiya.com. As these are services rather than goods, “returns” in the traditional sense do not
        apply; cancellations and refunds for classes and retreats are covered by our{" "}
        <LegalLink href="/refund-policy">Refund Policy</LegalLink>.
      </p>

      <h2>If You Purchase Merchandise</h2>
      <p>
        If we offer physical merchandise for sale in future (e.g. yoga mats, apparel, or retreat take-home items), the
        following applies:
      </p>
      <ul>
        <li>Unused, unopened items may be exchanged or refunded within 7 days of purchase, with proof of purchase</li>
        <li>Items must be returned in their original condition and packaging</li>
        <li>
          Return shipping costs (if applicable) are the customer’s responsibility unless the item was faulty or incorrect
        </li>
        <li>Faulty or incorrect items are replaced or refunded in full, including reasonable return shipping costs</li>
      </ul>

      <h2>Questions</h2>
      <p>
        If you’re unsure whether something you’ve booked or purchased falls under this policy or the Refund Policy,
        contact us using the details on our <LegalLink href="/contact-details">Contact page</LegalLink> and we’ll point
        you to the right one.
      </p>
    </LegalPage>
  );
}
