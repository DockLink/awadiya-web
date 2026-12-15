import type { Metadata } from "next";
import hero from "@/public/images/story/hero.jpg";
import { site } from "@/data/site";
import { people } from "@/data/story";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/shared/PageHero";
import { Destinations } from "@/components/home/Destinations";
import { BookingBand } from "@/components/BookingBand";
import { Community, People, Story, Timeline, Values, VisionMission } from "@/components/story/Sections";

export const metadata: Metadata = {
  title: { absolute: "Our Story — From 1 World Yoga Ella to Avadiya | Avadiya" },
  description:
    "Avadiya means “awakening”. How a yoga shala in Ella grew into an eco-retreat in Maligawila, Sri Lanka, and the people who run it.",
  alternates: { canonical: "/our-story" },
  openGraph: {
    title: "Our Story | Avadiya",
    images: [{ url: "/images/story/og-story.jpg", width: 1200, height: 630, alt: "Meditation in the forest" }],
  },
};

const founder = people.find((p) => p.role.startsWith("Founder"));
const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "Our Story",
  url: `${site.url}/our-story`,
  about: {
    "@type": "Organization",
    name: site.name,
    url: site.url,
    ...(founder && { founder: { "@type": "Person", name: founder.name, jobTitle: founder.role } }),
    employee: people.filter((p) => p !== founder).map((p) => ({ "@type": "Person", name: p.name, jobTitle: p.role })),
  },
};

export default function Page() {
  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <PageHero
        image={hero}
        alt="A woman in white meditating cross-legged on a bed of pine needles in the forest"
        eyebrow="Our story"
        title={
          <>
            Avadiya means <em className="font-normal italic text-[#f3e3c8]">awakening</em>
          </>
        }
        intro="A nature-based wellbeing and retreat initiative, bringing people closer to nature, awareness and authentic human connection."
        actions={
          <Button href="#story-title" variant="outline-light" className="backdrop-blur-sm">
            Read our story
          </Button>
        }
        position="50% 3%"
      />
      <Story />
      <Timeline />
      <VisionMission />
      <Values />
      <People />
      <Community />
      <div className="bg-stone/60">
        <Destinations />
      </div>
      <BookingBand title="Come and see for yourself" message="Hi, I read your story on the Avadiya website and would like to know more about " />
    </>
  );
}
