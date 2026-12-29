import { site } from "@/data/site";
import type { Retreat } from "@/data/retreats";
import type { FaqItem } from "@/data/faq";

export function organizationJsonLd() {
  const { ella, retreat } = site.locations;
  const sameAs = Object.values(site.social).filter(Boolean);
  const business = (loc: typeof ella | typeof retreat, type: string) => ({
    "@type": type,
    name: loc.name,
    telephone: site.phoneDisplay,
    email: site.email,
    url: site.url,
    address: {
      "@type": "PostalAddress",
      streetAddress: loc.street,
      addressLocality: loc.locality,
      addressCountry: loc.country,
    },
    parentOrganization: { "@type": "Organization", name: site.name },
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: site.name, url: site.url, email: site.email, sameAs },
      { ...business(ella, "SportsActivityLocation"), openingHours: "Mo-Su 09:00-20:00", priceRange: "LKR 3,500" },
      business(retreat, "LodgingBusiness"),
    ],
  };
}

export function retreatEventsJsonLd(items: Retreat[]) {
  return {
    "@context": "https://schema.org",
    "@graph": items.map((r) => ({
      "@type": "Event",
      name: `${r.name} at Avadiya`,
      startDate: r.start,
      endDate: r.end,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: site.locations.retreat.name,
        address: { "@type": "PostalAddress", addressLocality: "Maligawila", addressCountry: "LK" },
      },
      organizer: { "@type": "Organization", name: site.name, url: site.url },
      offers: {
        "@type": "Offer",
        price: r.price,
        priceCurrency: r.currency,
        availability: r.status === "full" ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
        url: `${site.url}/retreats`,
      },
    })),
  };
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}
