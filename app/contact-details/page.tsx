import type { Metadata } from "next";
import { site } from "@/data/site";
import { waLink } from "@/lib/whatsapp";
import { LegalLink, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Contact Details",
  description: `Business contact details for Avadiya / 1 World Yoga: phone and WhatsApp ${site.phoneDisplay}, email, locations and hours.`,
  alternates: { canonical: "/contact-details" },
};

export default function Page() {
  const { business, social } = site;
  return (
    <LegalPage title="Contact Details" path="/contact-details">
      <p className="text-lg text-ink">{business.name}</p>

      <h2>Email &amp; phone</h2>
      <p>
        Business email: <LegalLink href={`mailto:${business.email}`}>{business.email}</LegalLink>
        <br />
        Phone: <LegalLink href={site.phoneHref}>{site.phoneDisplay}</LegalLink>
        <br />
        WhatsApp: <LegalLink href={waLink("Hi, I have a question about ")}>{site.phoneDisplay}</LegalLink>
      </p>

      <h2>Locations</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {business.addresses.map((a) => (
          <address key={a.name} className="rounded-2xl bg-white p-6 not-italic ring-1 ring-forest/10">
            <strong className="font-medium text-forest">{a.name}</strong>
            <br />
            {a.address}
            <br />
            {a.use}
          </address>
        ))}
      </div>

      <h2>Hours</h2>
      <p>
        Daily classes run per the published <LegalLink href="/ella-yoga-classes">class schedule</LegalLink>; our team
        responds to enquiries by WhatsApp and email during business hours, typically 8am–6pm Sri Lanka time.
      </p>

      <h2>Follow us</h2>
      <ul>
        <li>Instagram: <LegalLink href={social.instagram}>@avadiya_srilanka</LegalLink></li>
        <li>Facebook: <LegalLink href={social.facebook}>Avadiya</LegalLink></li>
        <li>YouTube: <LegalLink href={social.youtube}>@yogatutorial</LegalLink></li>
      </ul>

      <p>
        Ready to book, or have a question? Use our <LegalLink href="/contact">booking and inquiry page</LegalLink>.
      </p>
    </LegalPage>
  );
}
