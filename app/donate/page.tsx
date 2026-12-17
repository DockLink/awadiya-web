import type { Metadata } from "next";
import Image from "next/image";
import heroFallback from "@/public/images/donate/hero.jpg";
import { site } from "@/data/site";
import { campaignProgress } from "@/data/campaigns";
import { getDonateContent } from "@/lib/cms/donate";
import type { DonateContent } from "@/lib/cms/donate-types";
import { placeholderFor } from "@/lib/cms/ella-types";
import { formatLkr } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Check, Leaf, WhatsAppIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/shared/PageHero";
import { FaqList } from "@/components/shared/FaqList";
import { BookingBand } from "@/components/BookingBand";
import { CampaignCard } from "@/components/donate/CampaignCard";

/** Page content is edited in /admin/donate and stored in Supabase (see lib/cms/donate.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getDonateContent();
  return {
    title: settings.seoTitle,
    description: settings.seoDescription,
    alternates: { canonical: "/donate" },
    openGraph: {
      title: "Give with Avadiya",
      images: [{ url: "/images/donate/og-donate.jpg", width: 1200, height: 630, alt: "A family planting a young tree at Avadiya" }],
    },
  };
}

function TotalsCard({ active }: { active: DonateContent["campaigns"] }) {
  if (!active.length) return null;
  const goal = active.reduce((s, c) => s + c.goalLkr, 0);
  const raised = active.reduce((s, c) => s + c.raisedLkr, 0);
  const percent = campaignProgress({ goalLkr: goal, raisedLkr: raised }).percent;
  return (
    <div className="hidden w-80 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:block">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-white/70">Raised together</p>
      <p className="mt-2 font-serif text-4xl leading-tight">{formatLkr(raised)}</p>
      <p className="mt-1 text-sm text-white/80">
        of {formatLkr(goal)} across {active.length} open campaign{active.length === 1 ? "" : "s"}
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden>
        <div className="h-full rounded-full bg-[#f3e3c8]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default async function Page() {
  const content = await getDonateContent();
  const { sections: s, settings } = content;
  const giving = { bank: settings.bank, bankNote: settings.bankNote, presets: settings.presets, minLkr: settings.minLkr };
  const bank = settings.bank;
  const active = content.campaigns.filter((c) => c.status === "active");
  const upcoming = content.campaigns.filter((c) => c.status === "upcoming");
  const completed = content.campaigns.filter((c) => c.status === "completed");
  const hero = s.hero;
  const help = s.help;
  const shareMessage = (settings.shareMessage || "Hi, I'd like to share your donation campaigns: {link}").replace("{link}", `${site.url}/donate`);

  return (
    <>
      <PageHero
        image={hero.image?.src ?? heroFallback}
        alt={hero.image?.alt ?? "A family planting a young tree together in the Avadiya garden"}
        position={hero.image?.position || "50% 35%"}
        eyebrow={hero.eyebrow}
        title={<span className="text-balance">{hero.title}</span>}
        intro={hero.intro || undefined}
        actions={
          <>
            <Button href="#campaigns">
              See campaigns <ArrowRight />
            </Button>
            <Button href={waLink(hero.message || "Hi, I'd like to know more about your donation campaigns.")} variant="outline-light">
              <WhatsAppIcon /> Ask us anything
            </Button>
          </>
        }
        aside={<TotalsCard active={active} />}
      />

      {/* Promises */}
      {s.promises.visible && content.promises.length > 0 && (
        <section aria-label={s.promises.title || "How giving works"} className="border-b border-forest/10 bg-sand">
          <Container className="grid gap-8 py-12 sm:grid-cols-3 sm:py-14">
            {content.promises.map((p) => (
              <div key={p.id} className="flex gap-4">
                <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-moss/10 text-moss">
                  <Leaf className="size-5" />
                </span>
                <div>
                  <h2 className="font-sans text-base font-semibold text-forest">{p.title}</h2>
                  {p.text && <p className="mt-1 leading-relaxed text-muted">{p.text}</p>}
                </div>
              </div>
            ))}
          </Container>
        </section>
      )}

      {/* Active campaigns */}
      <section id="campaigns" aria-labelledby="campaigns-title" className="scroll-mt-24 py-20 sm:py-28">
        <Container>
          <SectionHeading id="campaigns-title" eyebrow={s.campaigns.eyebrow || undefined} title={s.campaigns.title} intro={s.campaigns.intro || undefined} />
          {active.length ? (
            <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
              {active.map((c, i) => (
                <CampaignCard key={c.id} campaign={c} giving={giving} priority={i < 2} />
              ))}
            </ul>
          ) : (
            <p className="mt-10 rounded-2xl bg-stone/60 p-6 text-muted">
              {s.campaigns.message || "No campaign is open right now. Message us on WhatsApp to hear when the next one starts."}
            </p>
          )}
        </Container>
      </section>

      {/* Upcoming */}
      {s.upcoming.visible && upcoming.length > 0 && (
        <section aria-labelledby="upcoming-title" className="bg-stone/50 py-20 sm:py-24">
          <Container>
            <SectionHeading id="upcoming-title" eyebrow={s.upcoming.eyebrow || undefined} title={s.upcoming.title} intro={s.upcoming.intro || undefined} />
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
              {upcoming.map((c) => (
                <CampaignCard key={c.id} campaign={c} giving={giving} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Completed */}
      {s.completed.visible && completed.length > 0 && (
        <section aria-labelledby="completed-title" className="py-20 sm:py-28">
          <Container>
            <SectionHeading id="completed-title" eyebrow={s.completed.eyebrow || undefined} title={s.completed.title} intro={s.completed.intro || undefined} />
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
              {completed.map((c) => (
                <CampaignCard key={c.id} campaign={c} giving={giving} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Other ways to help */}
      {help.visible && (
        <section aria-labelledby="help-title" className="bg-forest text-sand">
          <Container className={`grid items-center gap-10 py-20 sm:py-24 lg:gap-16 ${help.image ? "lg:grid-cols-2" : ""}`}>
            {help.image && (
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl sm:aspect-[4/3] lg:aspect-[4/5]">
                <Image
                  src={help.image.src}
                  alt={help.image.alt}
                  fill
                  placeholder={placeholderFor(help.image.src)}
                  sizes="(min-width: 1024px) 34rem, 100vw"
                  className="object-cover"
                  style={{ objectPosition: help.image.position || "50% 55%" }}
                />
              </div>
            )}
            <div>
              {help.eyebrow && <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#c9d4a8]">{help.eyebrow}</p>}
              <h2 id="help-title" className="mt-3 text-4xl leading-[1.08] text-sand sm:text-5xl">
                {help.title}
              </h2>
              {help.intro && <p className="mt-4 text-lg text-sand/75">{help.intro}</p>}
              {content.helpWays.length > 0 && (
                <ul className="mt-8 space-y-5">
                  {content.helpWays.map((w) => (
                    <li key={w.id} className="flex gap-4">
                      <Check className="mt-1 size-5 shrink-0 text-[#c9d4a8]" />
                      <div>
                        <p className="font-medium text-sand">{w.title}</p>
                        {w.text && <p className="mt-1 leading-relaxed text-sand/75">{w.text}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {bank.accountNumber && (
                <div className="mt-8 rounded-2xl border border-sand/15 bg-white/5 p-5 text-sm">
                  <p className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-sand/60">Bank transfer</p>
                  <p className="mt-2 text-sand">
                    {bank.accountName} · {bank.bank}
                    {bank.branch && `, ${bank.branch}`}
                  </p>
                  <p className="mt-1 font-mono text-lg tracking-wider text-sand">{bank.accountNumber}</p>
                  {settings.bankNote && <p className="mt-2 text-sand/70">{settings.bankNote}</p>}
                </div>
              )}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href="/retreats" variant="light">
                  Join a retreat
                </Button>
                <Button href={waLink(shareMessage)} variant="outline-light">
                  <WhatsAppIcon /> Share on WhatsApp
                </Button>
              </div>
            </div>
          </Container>
        </section>
      )}

      {s.faq.visible && content.faqs.length > 0 && (
        <FaqList items={content.faqs} eyebrow={s.faq.eyebrow || undefined} title={s.faq.title} intro={s.faq.intro || undefined} />
      )}

      <BookingBand title={s.band.title} message={s.band.message || "Hi, I'd like to support Avadiya's campaigns. Could you tell me more about "} />
    </>
  );
}
