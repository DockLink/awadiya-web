import type { Metadata } from "next";
import Image from "next/image";
import hero from "@/public/images/donate/hero.jpg";
import volunteer from "@/public/images/donate/volunteer.jpg";
import { site } from "@/data/site";
import { campaigns, campaignProgress } from "@/data/campaigns";
import { donateFaq } from "@/data/faq";
import { formatLkr } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Check, Leaf, WhatsAppIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/shared/PageHero";
import { FaqList } from "@/components/shared/FaqList";
import { BookingBand } from "@/components/BookingBand";
import { CampaignCard } from "@/components/donate/CampaignCard";

export const metadata: Metadata = {
  title: "Donate: Tree Planting, Relief & Village Campaigns",
  description:
    "Support Avadiya's giving campaigns in Maligawila, Sri Lanka: native tree planting, Cyclone Ditwah recovery and village projects. See how much each campaign still needs.",
  alternates: { canonical: "/donate" },
  openGraph: {
    title: "Give with Avadiya",
    images: [{ url: "/images/donate/og-donate.jpg", width: 1200, height: 630, alt: "A family planting a young tree at Avadiya" }],
  },
};

const active = campaigns.filter((c) => c.status === "active");
const upcoming = campaigns.filter((c) => c.status === "upcoming");
const completed = campaigns.filter((c) => c.status === "completed");

const activeGoal = active.reduce((s, c) => s + c.goalLkr, 0);
const activeRaised = active.reduce((s, c) => s + c.raisedLkr, 0);
const activePercent = campaignProgress({ goalLkr: activeGoal, raisedLkr: activeRaised }).percent;

const promises = [
  { title: "Every rupee, accounted for", text: "Each campaign says exactly what the money buys, and we post photos once it's done." },
  { title: "Live, honest totals", text: "Only gifts we have confirmed count towards a goal. No estimates, no pledges." },
  { title: "Done by our own hands", text: "Guests, neighbours and the Avadiya family plant, cook and build together." },
];

function TotalsCard() {
  if (!active.length) return null;
  return (
    <div className="hidden w-80 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:block">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-white/70">Raised together</p>
      <p className="mt-2 font-serif text-4xl leading-tight">{formatLkr(activeRaised)}</p>
      <p className="mt-1 text-sm text-white/80">
        of {formatLkr(activeGoal)} across {active.length} open campaign{active.length === 1 ? "" : "s"}
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden>
        <div className="h-full rounded-full bg-[#f3e3c8]" style={{ width: `${activePercent}%` }} />
      </div>
    </div>
  );
}

export default function Page() {
  const bank = site.donationBank;

  return (
    <>
      <PageHero
        image={hero}
        alt="A family planting a young tree together in the Avadiya garden"
        position="50% 35%"
        eyebrow="Give with Avadiya"
        title={
          <>
            Small acts,
            <br />
            shared roots
          </>
        }
        intro="Avadiya means awakening. Part of that is caring for the forest, the village and the families around us. Every campaign below shows exactly what it still needs."
        actions={
          <>
            <Button href="#campaigns">
              See campaigns <ArrowRight />
            </Button>
            <Button href={waLink("Hi, I'd like to know more about your donation campaigns.")} variant="outline-light">
              <WhatsAppIcon /> Ask us anything
            </Button>
          </>
        }
        aside={<TotalsCard />}
      />

      {/* Promises */}
      <section aria-label="How giving works" className="border-b border-forest/10 bg-sand">
        <Container className="grid gap-8 py-12 sm:grid-cols-3 sm:py-14">
          {promises.map((p) => (
            <div key={p.title} className="flex gap-4">
              <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-moss/10 text-moss">
                <Leaf className="size-5" />
              </span>
              <div>
                <h2 className="font-sans text-base font-semibold text-forest">{p.title}</h2>
                <p className="mt-1 leading-relaxed text-muted">{p.text}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      {/* Active campaigns */}
      <section id="campaigns" aria-labelledby="campaigns-title" className="scroll-mt-24 py-20 sm:py-28">
        <Container>
          <SectionHeading
            id="campaigns-title"
            eyebrow="Open now"
            title="Campaigns you can give to"
            intro="Pick a cause, see what's left to raise, and give any amount. Bank transfers are added to the total as soon as we confirm them."
          />
          {active.length ? (
            <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
              {active.map((c, i) => (
                <CampaignCard key={c.slug} campaign={c} priority={i < 2} />
              ))}
            </ul>
          ) : (
            <p className="mt-10 rounded-2xl bg-stone/60 p-6 text-muted">
              No campaign is open right now. Message us on WhatsApp to hear when the next one starts.
            </p>
          )}
        </Container>
      </section>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <section aria-labelledby="upcoming-title" className="bg-stone/50 py-20 sm:py-24">
          <Container>
            <SectionHeading id="upcoming-title" eyebrow="Coming up" title="Starting soon" />
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
              {upcoming.map((c) => (
                <CampaignCard key={c.slug} campaign={c} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <section aria-labelledby="completed-title" className="py-20 sm:py-28">
          <Container>
            <SectionHeading
              id="completed-title"
              eyebrow="Thank you"
              title="What your gifts have done"
              intro="Finished campaigns stay here, so you can see where the money went."
            />
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
              {completed.map((c) => (
                <CampaignCard key={c.slug} campaign={c} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Other ways to help */}
      <section aria-labelledby="help-title" className="bg-forest text-sand">
        <Container className="grid items-center gap-10 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl sm:aspect-[4/3] lg:aspect-[4/5]">
            <Image
              src={volunteer}
              alt="A guest kneeling to plant a sapling in fresh soil, palms and sky behind"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 34rem, 100vw"
              className="object-cover"
              style={{ objectPosition: "50% 55%" }}
            />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#c9d4a8]">Other ways to help</p>
            <h2 id="help-title" className="mt-3 text-4xl leading-[1.08] text-sand sm:text-5xl">
              Give your hands, not only your rupees
            </h2>
            <ul className="mt-8 space-y-5">
              {[
                ["Plant with us", "Every Avadiya retreat includes a tree planting. Join one and put a tree in the ground yourself."],
                ["Bring what's needed", "Clothes, school books and dry food for relief campaigns. Message us first so we can tell you what's most useful."],
                ["Share a campaign", "One message to the right friend can finish a goal. Send this page on WhatsApp."],
              ].map(([title, text]) => (
                <li key={title} className="flex gap-4">
                  <Check className="mt-1 size-5 shrink-0 text-[#c9d4a8]" />
                  <div>
                    <p className="font-medium text-sand">{title}</p>
                    <p className="mt-1 leading-relaxed text-sand/75">{text}</p>
                  </div>
                </li>
              ))}
            </ul>

            {bank.accountNumber && (
              <div className="mt-8 rounded-2xl border border-sand/15 bg-white/5 p-5 text-sm">
                <p className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-sand/60">Bank transfer</p>
                <p className="mt-2 text-sand">
                  {bank.accountName} · {bank.bank}
                  {bank.branch && `, ${bank.branch}`}
                </p>
                <p className="mt-1 font-mono text-lg tracking-wider text-sand">{bank.accountNumber}</p>
                <p className="mt-2 text-sand/70">Add the campaign name as the reference, and send us the slip on WhatsApp.</p>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/retreats" variant="light">
                Join a retreat
              </Button>
              <Button href={waLink(`Hi, I'd like to share your donation campaigns: ${site.url}/donate`)} variant="outline-light">
                <WhatsAppIcon /> Share on WhatsApp
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <FaqList items={donateFaq} eyebrow="Before you give" title="Questions about giving" intro="Something else on your mind? Message us, we're happy to explain." />

      <BookingBand title="Want to give another way?" message="Hi, I'd like to support Avadiya's campaigns. Could you tell me more about " />
    </>
  );
}
