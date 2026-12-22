import type { Metadata } from "next";
import { LegalLink, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms for booking Avadiya yoga classes, multi-day retreats and one-day retreats in Sri Lanka.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function Page() {
  return (
    <LegalPage title="Terms & Conditions" updated="21 December 2026" path="/terms-and-conditions">
      <p>
        These Terms &amp; Conditions set out the agreement between Avadiya / 1 World Yoga (“Avadiya,” “we,” “us”) and
        anyone booking a class, retreat, or other service through avadiya.com, WhatsApp, Instagram, or our partner
        listings (together, “you”). By booking with us, you agree to these terms.
      </p>

      <h2>1. Our Services</h2>
      <p>
        We offer daily yoga classes and wellness experiences at 1 World Yoga (Ella), and multi-day and one-day retreats
        at Avadiya (Maligawila/Okkampitiya), including the Awakening Yoga Retreat, Avadiya Spiritual Retreat programs,
        and periodic one-day retreats such as Wild Stillness. Schedules, pricing, and inclusions are as published on our
        website and listings at the time of booking, and may change for future dates.
      </p>

      <h2>2. Bookings &amp; Payment</h2>
      <ul>
        <li>
          Bookings are confirmed once payment (in full, or a deposit where stated) is received through OnePay or another
          method we accept.
        </li>
        <li>
          Prices are shown in LKR (or USD for international retreat guests, where stated) and include the inclusions
          listed on the specific class or retreat page.
        </li>
        <li>
          It is your responsibility to check booking details (dates, numbers, inclusions) before paying, as changes
          after confirmation may not always be possible.
        </li>
      </ul>

      <h2>3. Cancellations &amp; Refunds</h2>
      <p>
        Cancellations, rescheduling, and refunds are governed by our separate{" "}
        <LegalLink href="/refund-policy">Refund Policy</LegalLink>, which forms part of these Terms &amp; Conditions.
      </p>

      <h2>4. Health, Safety &amp; Participation</h2>
      <ul>
        <li>
          Yoga, sound journeys, and retreat activities involve physical movement and, at Avadiya, outdoor and jungle
          terrain. You confirm that you are physically able to participate, and you must tell us in advance of any
          injury, medical condition, pregnancy, or allergy that may affect your participation.
        </li>
        <li>
          Participation is at your own risk. Instructors will offer guidance and posture variations, but you are
          responsible for working within your own physical limits.
        </li>
        <li>
          We are not liable for injury, illness, loss, or damage arising from your participation, except where this is
          caused by our negligence and cannot be excluded under Sri Lankan law.
        </li>
        <li>
          We may refuse participation, or ask a guest to leave a class or retreat without refund, where conduct
          endangers the guest’s own safety or that of others, or disrupts the experience for other guests.
        </li>
      </ul>

      <h2>5. Your Conduct</h2>
      <p>
        We ask all guests to treat instructors, staff, and fellow guests with respect, and to follow local customs and
        any site-specific safety guidance (e.g. around rivers, jeeps, or off-grid facilities at Avadiya).
      </p>

      <h2>6. Limitation of Liability</h2>
      <p>
        To the fullest extent permitted by Sri Lankan law, Avadiya’s liability for any claim arising from your booking is
        limited to the amount you paid for that class or retreat. We are not liable for indirect or consequential
        losses, including missed flights, connecting travel, or other arrangements affected by a change to your class or
        retreat.
      </p>

      <h2>7. Force Majeure</h2>
      <p>
        We are not liable for delay or failure to provide a service due to events beyond our reasonable control (severe
        weather, natural disaster, civil unrest, government restrictions, or similar). Where this happens, we will offer
        a reschedule or refund in line with our <LegalLink href="/refund-policy">Refund Policy</LegalLink> where
        reasonably possible.
      </p>

      <h2>8. Intellectual Property</h2>
      <p>
        Content on avadiya.com and our social media (text, photos, video, and branding) belongs to Avadiya or is used
        with permission. Photos or video taken of you during a class or retreat may be used in our marketing unless you
        tell us in advance that you’d prefer not to be featured.
      </p>

      <h2>9. Dispute Resolution</h2>
      <p>
        If an issue arises, contact us first (see <LegalLink href="/contact-details">Contact Details</LegalLink>) so we
        can try to resolve it directly. Any dispute that cannot be resolved this way will be subject to the exclusive
        jurisdiction of the courts of Sri Lanka.
      </p>

      <h2>10. Governing Law</h2>
      <p>These Terms &amp; Conditions are governed by the laws of Sri Lanka.</p>

      <h2>11. Changes to These Terms</h2>
      <p>
        We may update these Terms &amp; Conditions from time to time; the date above shows the last revision. Continuing
        to book with us after a change means you accept the updated terms.
      </p>
    </LegalPage>
  );
}
