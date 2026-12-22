import type { Metadata } from "next";
import { LegalLink, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Avadiya handles the personal information you share with us.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <LegalPage title="Privacy Policy" updated="21 December 2026" path="/privacy">
      <p>
        Avadiya / 1 World Yoga (“Avadiya,” “we,” “us”) respects your privacy. This policy explains what personal data we
        collect through avadiya.com and our booking channels, how we use it, and your rights under Sri Lanka’s Personal
        Data Protection Act No. 9 of 2022.
      </p>

      <h2>1. What We Collect</h2>
      <ul>
        <li>Contact details: name, email address, phone/WhatsApp number</li>
        <li>Booking details: class or retreat selected, dates, number of guests</li>
        <li>
          Health &amp; dietary information: where relevant for retreats (e.g. allergies, injuries, medical conditions),
          provided voluntarily so we can plan your stay safely
        </li>
        <li>
          Payment information: processed directly by our payment gateway, OnePay; we do not store your card or bank
          account numbers
        </li>
        <li>Communications: messages you send us by WhatsApp, Instagram, email, or the website contact form</li>
      </ul>

      <h2>2. How We Use Your Data</h2>
      <ul>
        <li>To confirm and manage your booking</li>
        <li>To communicate about your class, retreat, or enquiry</li>
        <li>To process payments and refunds</li>
        <li>To send updates about schedules, new retreats, or offers, only if you have opted in</li>
        <li>To improve our classes, retreats, and website</li>
      </ul>
      <p>We do not sell your personal data to third parties.</p>

      <h2>3. Who We Share It With</h2>
      <ul>
        <li>OnePay, to process payments securely</li>
        <li>
          Transport and accommodation partners, only where needed to run a retreat you’ve booked (e.g. jeep transfers,
          additional lodging)
        </li>
        <li>Resend, the email service that delivers our website’s inquiry and booking forms to our inbox</li>
        <li>Google, only if you tap “Show map” to load a map on this site; Google may then set its own cookies</li>
        <li>Sri Lankan authorities, only where required by law</li>
      </ul>

      <h2>4. How We Store It</h2>
      <p>
        Booking and contact records are kept for as long as needed to provide our services and meet accounting and legal
        requirements, then deleted or anonymized. Data is kept on password-protected systems (email, booking platform,
        and website database).
      </p>

      <h2>5. Cookies</h2>
      <p>
        Our website uses cookies to understand site traffic and improve your browsing experience. You can control cookies
        through your browser settings; declining non-essential cookies will not affect your ability to browse or book.
      </p>

      <h2>6. Your Rights</h2>
      <p>You can ask us at any time to:</p>
      <ul>
        <li>See what personal data we hold about you</li>
        <li>Correct inaccurate data</li>
        <li>Delete your data, where we are not required to keep it for legal or accounting reasons</li>
        <li>Withdraw consent to marketing messages</li>
      </ul>
      <p>
        To exercise any of these rights, contact us using the details on our{" "}
        <LegalLink href="/contact-details">Contact page</LegalLink>.
      </p>

      <h2>7. Children</h2>
      <p>
        Our classes and retreats are intended for adults. We do not knowingly collect personal data from children without
        a parent or guardian’s involvement.
      </p>

      <h2>8. Changes to This Policy</h2>
      <p>We may update this policy from time to time; the date above shows the last revision.</p>
    </LegalPage>
  );
}
