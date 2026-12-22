import Link from "next/link";
import { cacheLife } from "next/cache";
import { legalPages, site } from "@/data/site";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Section";
import { Facebook, Instagram, MapPin, Star, WhatsAppIcon, YouTube } from "@/components/ui/Icons";
import { waLink } from "@/lib/whatsapp";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await getCurrentYear();
  const { ella, retreat } = site.locations;
  const socials = [
    { label: "Instagram", href: site.social.instagram, Icon: Instagram },
    { label: "Facebook", href: site.social.facebook, Icon: Facebook },
    { label: "YouTube", href: site.social.youtube, Icon: YouTube },
  ];

  return (
    <footer className="bg-forest-deep text-sand/85">
      <Container className="grid gap-12 py-16 sm:py-20 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo className="text-sand" />
          <p className="mt-5 max-w-xs leading-relaxed text-sand/70">{site.description}</p>
          <ul className="mt-6 flex gap-2" aria-label="Social media">
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-sand/20 transition-colors hover:bg-sand hover:text-forest"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 md:col-span-5">
          {[ella, retreat].map((loc) => (
            <address key={loc.name} className="not-italic">
              <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.18em] text-sand">{loc.name}</h2>
              <p className="mt-3 leading-relaxed text-sand/70">
                {loc.street}
                <br />
                {loc.locality}, Sri Lanka
                <br />
                {loc.hours}
              </p>
              <a
                href={loc.directions}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm text-sand underline decoration-sand/30 underline-offset-4 hover:decoration-sand"
              >
                <MapPin /> Get directions
              </a>
            </address>
          ))}
        </div>

        <div className="md:col-span-3">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.18em] text-sand">Get in touch</h2>
          <ul className="mt-3 space-y-2 text-sand/80">
            <li>
              <a
                href={waLink("Hi, I found you on the Avadiya website and would like to know more about ")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-sand"
              >
                <WhatsAppIcon className="size-4" /> {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-sand">
                {site.email}
              </a>
            </li>
            <li>
              <a
                href={site.googleReviews[0].href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-sand"
              >
                <Star className="size-4" /> Read our Google reviews
              </a>
            </li>
            {site.social.tripadvisor && (
              <li>
                <a href={site.social.tripadvisor} target="_blank" rel="noopener noreferrer" className="hover:text-sand">
                  TripAdvisor
                </a>
              </li>
            )}
          </ul>

          {site.newsletterAction ? (
            <form action={site.newsletterAction} method="post" target="_blank" className="mt-8">
              <label htmlFor="newsletter-email" className="text-sm font-medium text-sand">
                New retreat dates, by email
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="min-h-11 w-full min-w-0 rounded-full border border-sand/25 bg-transparent px-4 text-sand placeholder:text-sand/40"
                />
                <button type="submit" className="min-h-11 shrink-0 rounded-full bg-sand px-4 text-sm font-medium text-forest hover:bg-white">
                  Sign up
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-8 text-sm leading-relaxed text-sand/70">
              New retreat dates are announced first on{" "}
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="text-sand underline underline-offset-4">
                Instagram
              </a>
              .
            </p>
          )}
        </div>
      </Container>

      <div className="border-t border-sand/10">
        <Container className="flex flex-col gap-2 py-6 text-sm text-sand/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          <nav aria-label="Policies">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {legalPages.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="hover:text-sand">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
    </footer>
  );
}
