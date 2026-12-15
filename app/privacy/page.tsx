import type { Metadata } from "next";
import { site } from "@/data/site";
import { Container } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Avadiya handles the personal information you share with us.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <section className="pb-24 pt-36 sm:pt-44">
      <Container className="max-w-3xl space-y-5 leading-relaxed text-muted [&_h2]:mt-10 [&_h2]:text-3xl">
        <h1 className="text-5xl">Privacy policy</h1>
        <p>Last updated: December 2026.</p>
        <h2>What we collect</h2>
        <p>
          This website has no user accounts and sets no tracking or advertising cookies. We only receive personal
          information you choose to send us: your name, email address, phone number and message when you contact us by
          WhatsApp, email or the inquiry form, and your email address if you sign up for retreat news.
        </p>
        <h2>How we use it</h2>
        <p>
          We use your details only to answer your questions, arrange your class or retreat booking, and, if you asked
          for it, tell you about new retreat dates. We never sell or share your information with third parties for
          marketing.
        </p>
        <h2>Third-party services</h2>
        <p>
          The inquiry form on our Contact page is delivered to our inbox by Resend, an email service; we keep your
          message only as long as we need it to answer you and arrange your booking. Messages sent by WhatsApp are
          handled under WhatsApp&rsquo;s own privacy policy. Maps on this site load from Google only after you tap &ldquo;Show map&rdquo;; Google may then set its own
          cookies. Links to Google Maps, Instagram, Facebook and YouTube take you to those services, which have their own
          policies.
        </p>
        <h2>Your choices</h2>
        <p>
          You can ask us at any time to see, correct or delete the information we hold about you, or to stop sending you
          emails. Contact us at <a className="text-clay underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a> or
          on WhatsApp at {site.phoneDisplay}.
        </p>
      </Container>
    </section>
  );
}
