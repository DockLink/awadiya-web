/**
 * Donate content from the files in data/. Used when Supabase isn't configured or can't be
 * reached. Keep in step with supabase/seed/donate.sql.
 */
import { site } from "@/data/site";
import { campaigns } from "@/data/campaigns";
import { donateFaq } from "@/data/faq";
import type { Section } from "@/lib/cms/ella-types";
import type { DonateContent, DonateSectionKey } from "@/lib/cms/donate-types";
import hero from "@/public/images/donate/hero.jpg";
import volunteer from "@/public/images/donate/volunteer.jpg";

const s = (p: Partial<Section>): Section => ({ eyebrow: "", title: "", intro: "", image: null, message: "", visible: true, ...p });
const entry = (id: string, title: string, text: string) => ({ id, label: "", title, text, image: null, imageAlt: "" });

export const donateSectionDefaults: Record<DonateSectionKey, Section> = {
  hero: s({
    eyebrow: "Give with Avadiya",
    title: "Small acts, shared roots",
    intro:
      "Avadiya means awakening. Part of that is caring for the forest, the village and the families around us. Every campaign below shows exactly what it still needs.",
    image: { src: hero, alt: "A family planting a young tree together in the Avadiya garden", position: "50% 35%" },
    message: "Hi, I'd like to know more about your donation campaigns.",
  }),
  promises: s({ title: "How giving works" }),
  campaigns: s({
    eyebrow: "Open now",
    title: "Campaigns you can give to",
    intro: "Pick a cause, see what's left to raise, and give any amount. Bank transfers are added to the total as soon as we confirm them.",
    message: "No campaign is open right now. Message us on WhatsApp to hear when the next one starts.",
  }),
  upcoming: s({ eyebrow: "Coming up", title: "Starting soon" }),
  completed: s({ eyebrow: "Thank you", title: "What your gifts have done", intro: "Finished campaigns stay here, so you can see where the money went." }),
  help: s({
    eyebrow: "Other ways to help",
    title: "Give your hands, not only your rupees",
    image: { src: volunteer, alt: "A guest kneeling to plant a sapling in fresh soil, palms and sky behind", position: "50% 55%" },
  }),
  faq: s({ eyebrow: "Before you give", title: "Questions about giving", intro: "Something else on your mind? Message us, we're happy to explain." }),
  band: s({ title: "Want to give another way?", message: "Hi, I'd like to support Avadiya's campaigns. Could you tell me more about " }),
};

export function donateFallback(): DonateContent {
  return {
    source: "fallback",
    settings: {
      bank: { ...site.donationBank },
      bankNote: "Add the campaign name as the reference, and send us the slip on WhatsApp.",
      presets: [1_000, 2_500, 5_000, 10_000],
      minLkr: 100,
      shareMessage: "Hi, I'd like to share your donation campaigns: {link}",
      seoTitle: "Donate: Tree Planting, Relief & Village Campaigns",
      seoDescription:
        "Support Avadiya's giving campaigns in Maligawila, Sri Lanka: native tree planting, Cyclone Ditwah recovery and village projects. See how much each campaign still needs.",
    },
    sections: donateSectionDefaults,
    campaigns: campaigns.map((c) => ({ ...c, id: c.slug })),
    promises: [
      entry("p1", "Every rupee, accounted for", "Each campaign says exactly what the money buys, and we post photos once it's done."),
      entry("p2", "Live, honest totals", "Only gifts we have confirmed count towards a goal. No estimates, no pledges."),
      entry("p3", "Done by our own hands", "Guests, neighbours and the Avadiya family plant, cook and build together."),
    ],
    helpWays: [
      entry("h1", "Plant with us", "Every Avadiya retreat includes a tree planting. Join one and put a tree in the ground yourself."),
      entry("h2", "Bring what's needed", "Clothes, school books and dry food for relief campaigns. Message us first so we can tell you what's most useful."),
      entry("h3", "Share a campaign", "One message to the right friend can finish a goal. Send this page on WhatsApp."),
    ],
    faqs: donateFaq,
  };
}
