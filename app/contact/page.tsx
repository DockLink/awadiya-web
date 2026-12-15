import type { Metadata } from "next";
import Link from "next/link";
import hero from "@/public/images/ella/shala-view.jpg";
import ellaMap from "@/public/images/ella/shala-path.jpg";
import retreatMap from "@/public/images/retreats/stay-fields.jpg";
import { site } from "@/data/site";
import { contactFaq } from "@/data/faq";
import { getInquiryOptions } from "@/lib/inquiry-options";
import { waLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, MapPin, WhatsAppIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/shared/PageHero";
import { MapFacade } from "@/components/shared/MapFacade";
import { FaqList } from "@/components/shared/FaqList";
import { InquiryForm } from "@/components/contact/InquiryForm";

export const metadata: Metadata = {
  title: { absolute: "Book a Class or Retreat | Contact Avadiya" },
  description: `Book a yoga class in Ella or a retreat at Avadiya. WhatsApp ${site.phoneDisplay} or send an inquiry — we reply within 24 hours.`,
  alternates: { canonical: "/contact" },
  openGraph: { title: "Book a Class or Retreat | Avadiya", images: [{ url: "/images/home/og-home.jpg", width: 1200, height: 630 }] },
};

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact Avadiya",
  url: `${site.url}/contact`,
  about: {
    "@type": "Organization",
    name: site.name,
    email: site.email,
    telephone: site.phoneDisplay.replace(/\s/g, ""),
    contactPoint: [{ "@type": "ContactPoint", contactType: "reservations", telephone: site.phoneDisplay.replace(/\s/g, ""), email: site.email, availableLanguage: ["English"] }],
  },
};

const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-6" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 6.5 8.5-6.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const FormIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-6" aria-hidden>
    <path d="M5 4h10l4 4v12H5z" strokeLinejoin="round" />
    <path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" strokeLinecap="round" />
  </svg>
);

function ThreeWays() {
  const card = "flex flex-col rounded-2xl bg-white p-7 ring-1 ring-forest/5 transition-shadow hover:shadow-lg hover:shadow-forest/5";
  return (
    <section aria-label="Ways to reach us" className="relative z-10 -mt-12 sm:-mt-16">
      <Container>
        <ul className="grid gap-4 md:grid-cols-3">
          <li className={`${card} ring-2 ring-whatsapp/30`}>
            <div className="flex items-center justify-between">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-whatsapp/10 text-whatsapp-dark">
                <WhatsAppIcon className="size-6" />
              </span>
              <span className="rounded-full bg-whatsapp/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-whatsapp-dark">Fastest</span>
            </div>
            <h2 className="mt-5 font-sans text-xl font-medium text-forest">WhatsApp</h2>
            <p className="mt-1 text-muted">{site.phoneDisplay}</p>
            <div className="mt-auto pt-6">
              <Button href={waLink("Hi, I'd like to book ")} variant="whatsapp" className="w-full">
                <WhatsAppIcon /> Message us
              </Button>
            </div>
          </li>
          <li className={card}>
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-moss/15 text-moss">
              <MailIcon />
            </span>
            <h2 className="mt-5 font-sans text-xl font-medium text-forest">Email</h2>
            <p className="mt-1 break-all text-muted">{site.email}</p>
            <div className="mt-auto pt-6">
              <Button href={`mailto:${site.email}?subject=${encodeURIComponent("Booking inquiry")}`} variant="outline" className="w-full">
                Write an email
              </Button>
            </div>
          </li>
          <li className={card}>
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-clay/10 text-clay">
              <FormIcon />
            </span>
            <h2 className="mt-5 font-sans text-xl font-medium text-forest">Inquiry form</h2>
            <p className="mt-1 text-muted">A few quick questions, under a minute.</p>
            <div className="mt-auto pt-6">
              <Button href="#inquiry" variant="outline" className="w-full">
                Start the questions
              </Button>
            </div>
          </li>
        </ul>
      </Container>
    </section>
  );
}

async function Inquiry() {
  const options = await getInquiryOptions();
  return (
    <section id="inquiry" aria-labelledby="inquiry-title" className="scroll-mt-24 py-20 sm:py-28">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <div>
          <SectionHeading id="inquiry-title" eyebrow="Send an inquiry" title="Tell us what you’re dreaming of" intro={`A real person reads every message. ${site.replyTime}`} />
          <ul className="mt-8 space-y-3 text-muted">
            <li>· A few one-click questions, then your name and number</li>
            <li>· No account, no payment now</li>
            <li>· We confirm your place before anything is paid</li>
            <li>· Bring a friend to a retreat: 20% off</li>
          </ul>
        </div>
        <InquiryForm options={options} />
      </Container>
    </section>
  );
}

function Locations() {
  const { ella, retreat } = site.locations;
  const places = [
    {
      loc: ella,
      query: "1 World Yoga Ella, Wellawaya Road, Ella, Sri Lanka",
      image: ellaMap,
      imageAlt: "The jungle path up to the shala in Ella",
      travel: "On Wellawaya Road in Ella, open daily. Message us on WhatsApp if you need help finding the way.",
      more: { href: "/ella-yoga-classes#find-us", label: "Finding the shala" },
    },
    {
      loc: retreat,
      query: "Maligawila Buddha Statue, Sri Lanka",
      image: retreatMap,
      imageAlt: "Open fields around the Avadiya retreat",
      travel: "We collect you from Maligawila temple; that transport is included in the retreat. Tell us where you’re travelling from and we’ll help you plan.",
      more: { href: "/retreats#getting-there", label: "Getting to the retreat" },
    },
  ];
  return (
    <section aria-labelledby="locations-title" className="bg-stone/60 py-20 sm:py-28">
      <Container>
        <SectionHeading id="locations-title" eyebrow="Where to find us" title="Two places, one family" />
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {places.map(({ loc, query, image, imageAlt, travel, more }) => (
            <article key={loc.name} className="overflow-hidden rounded-2xl bg-white ring-1 ring-forest/5">
              <MapFacade query={query} title={`Map showing ${loc.name}`} image={image} imageAlt={imageAlt} />
              <div className="p-7 sm:p-8">
                <Eyebrow>{loc.area}</Eyebrow>
                <h3 className="mt-2 text-3xl">{loc.name}</h3>
                <address className="mt-3 not-italic leading-relaxed text-muted">
                  {loc.street}, {loc.locality}, Sri Lanka
                  <br />
                  {loc.hours}
                </address>
                <p className="mt-4 leading-relaxed text-muted">{travel}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Button href={loc.directions}>
                    <MapPin className="size-5" /> Get directions
                  </Button>
                  <Link href={more.href} className="inline-flex items-center gap-1.5 font-medium text-clay hover:text-clay-dark">
                    {more.label} <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function Page() {
  return (
    <>
      <JsonLd data={contactJsonLd} />
      <PageHero
        short
        image={hero}
        alt="The wooden shala deck under a thatched roof, looking out to the hills of Ella"
        eyebrow="Contact"
        title="Book or ask a question"
        intro={`${site.replyTime} WhatsApp is the fastest.`}
        position="50% 60%"
      />
      <ThreeWays />
      <Inquiry />
      <Locations />
      <FaqList items={contactFaq} id="contact-faq" eyebrow="Good to know" title="Before you message" />
    </>
  );
}
