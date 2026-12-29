/**
 * Retreats content from the files in data/. Used when Supabase isn't configured or can't be
 * reached. Keep in step with prisma/seed/retreats.sql.
 */
import { site } from "@/data/site";
import { retreats } from "@/data/retreats";
import { bookingTerms, dietaryNote, groupSizeMax, included, itinerary, journeys, meetingPoint, nights, notIncluded, ravanaFalls, roomFacts, whatToBring } from "@/data/retreat";
import { retreatFaq } from "@/data/faq";
import type { Section } from "@/lib/cms/ella-types";
import type { RetreatContent, RetreatSectionKey } from "@/lib/cms/retreat-types";
import hero from "@/public/images/retreats/hero.jpg";
import whoTree from "@/public/images/retreats/who-tree.jpg";
import firstLight from "@/public/images/home/day-first-light.jpg";
import morning from "@/public/images/retreats/day-morning.jpg";
import midday from "@/public/images/retreats/day-midday.jpg";
import afternoon from "@/public/images/home/day-afternoon.jpg";
import dusk from "@/public/images/retreats/day-dusk.jpg";
import night from "@/public/images/retreats/day-night.jpg";
import house from "@/public/images/home/avadiya-retreat.jpg";
import hut from "@/public/images/retreats/stay-hut.jpg";
import bed from "@/public/images/retreats/stay-bed.jpg";
import lounge from "@/public/images/retreats/stay-lounge.jpg";
import clay from "@/public/images/retreats/stay-clay.jpg";
import path from "@/public/images/retreats/stay-path.jpg";
import nook from "@/public/images/retreats/stay-nook.jpg";
import fields from "@/public/images/retreats/stay-fields.jpg";
import amma from "@/public/images/home/life-kitchen.jpg";
import coconut from "@/public/images/retreats/food-coconut.jpg";
import garden from "@/public/images/retreats/food-garden.jpg";
import puja from "@/public/images/retreats/ritual-puja.jpg";
import tree from "@/public/images/retreats/ritual-tree.jpg";
import blessing from "@/public/images/retreats/ritual-blessing.jpg";

const s = (p: Partial<Section>): Section => ({ eyebrow: "", title: "", intro: "", image: null, message: "", visible: true, ...p });
const entry = (id: string, title: string, text: string, extra: Partial<RetreatContent["dayRhythm"][number]> = {}) => ({ id, label: "", title, text, image: null, imageAlt: "", ...extra });

export const retreatSectionDefaults: Record<RetreatSectionKey, Section> = {
  hero: s({
    eyebrow: "Avadiya Spiritual Retreat · Maligawila",
    title: "Step off the grid",
    intro: "Gift yourself the gift of presence. Yoga, meditation, river and jungle in an off-grid sanctuary in Maligawila, Sri Lanka.",
    image: { src: hero, alt: "Two guests resting among the roots of a giant tree at the Avadiya retreat", position: "50% 55%" },
    message: "Hi, I have a question about the Avadiya retreat: ",
  }),
  reviews: s({ title: "What our guests say" }),
  who: s({
    eyebrow: "Is this for you?",
    title: "Return to your quiet centre",
    image: { src: whoTree, alt: "A guest bowing at the foot of a giant tree in the retreat grounds", position: "" },
    message: "Small groups, all inclusive, guided by Christina and the Avadiya team.",
  }),
  dates: s({
    eyebrow: "Dates & prices",
    title: "Choose your dates",
    intro: "All inclusive, small groups. Pick your dates and how many of you are coming. Nothing is paid until we confirm your place.",
  }),
  terms: s({ title: "Booking terms" }),
  included: s({ eyebrow: "What’s included", title: "Everything, from the first breath to the last meal", intro: "From {price}, all inclusive, for your whole stay." }),
  day: s({ eyebrow: "A day at the retreat", title: "Follow the light, not the clock", intro: "Every day has its own rhythm. Exact timings are shared with you when you book." }),
  itinerary: s({ eyebrow: "Itinerary", title: "Your retreat, day by day" }),
  stay: s({
    eyebrow: "Where you stay",
    title: "Clay, wood and thatch, among old trees",
    intro: "Simple, natural shelters built by hand in an off-grid sanctuary. No Wi-Fi, by design. Tap a photo to look around.",
  }),
  food: s({
    eyebrow: "Food",
    title: "Our food doesn’t come from a supermarket",
    intro:
      "Vegetarian meals, herbal food and drinks, with herbs and plants from our organic and Ayurvedic gardens.\n\nAmma prepares everything in the authentic, traditional Sri Lankan way, using ancient tools that have fed Sri Lankans for centuries. Come and taste it for yourself.",
  }),
  rituals: s({
    eyebrow: "Rituals & community",
    title: "More than a retreat",
    intro: "Avadiya, meaning “awakening”, is a nature-based wellbeing initiative in the historic Maligawila region, with karma yoga projects that give back.",
  }),
  getting: s({
    eyebrow: "Getting there",
    title: "We’ll meet you at Maligawila temple",
    intro: `Transport from ${meetingPoint} to the retreat is included. Tell us where you’re travelling from (Ella, Colombo or the airport) and we’ll help you plan the journey.`,
    image: { src: fields, alt: "Open fields around the Avadiya retreat", position: "" },
    message: "Hi, I'm planning to join the Avadiya retreat and travelling from ",
  }),
  booking: s({
    eyebrow: "How to book",
    title: "Booking is a conversation",
    intro: "No accounts, no checkout. Just a message to a real person.",
    message: "Hi, I'd like to reserve the Avadiya retreat on ",
    visible: false,
  }),
  ravana: s({
    eyebrow: ravanaFalls ? `Coming ${ravanaFalls.opens}` : "Coming January 2027",
    title: "Avadiya Ravana Falls",
    intro: ravanaFalls?.text ?? "The next Avadiya space, opening near Ravana Falls.",
    message: "Hi, please let me know when Avadiya Ravana Falls opens.",
    visible: Boolean(ravanaFalls),
  }),
  faq: s({ eyebrow: "Before you book", title: "Retreat questions", intro: "Something else on your mind? Send us a message, we're happy to help." }),
  band: s({ title: "Ready to unplug?", message: "Hi, I'm interested in the Avadiya retreat on " }),
};

export function retreatFallback(today: string): RetreatContent {
  const first = retreats[0];
  return {
    source: "fallback",
    settings: {
      included,
      notIncluded,
      roomFacts,
      whatToBring,
      dietaryNote,
      meetingPoint,
      directionsUrl: site.locations.retreat.directions,
      mapQuery: "Maligawila Buddha Statue, Sri Lanka",
      deposit: bookingTerms.deposit,
      payment: bookingTerms.payment,
      cancellation: bookingTerms.cancellation,
      seoTitle: "Off-Grid Yoga Retreats in Sri Lanka | Avadiya, Maligawila",
      seoDescription: "Unplugged jungle retreats: daily yoga, pranayama, meditation, river time, jungle walks and Ayurvedic gardens. USD 250 all inclusive. Small groups.",
    },
    sections: retreatSectionDefaults,
    programs: first
      ? [
          {
            id: "awakening",
            slug: "awakening",
            name: first.name,
            summary: first.summary ?? "",
            days: 4,
            nights,
            groupSizeMax,
            price: first.price,
            currency: first.currency,
            priceNote: first.priceNote,
            location: first.location,
            guide: first.guide ?? "",
            offer: first.offer ?? "",
            maxGuests: first.maxGuests ?? 8,
          },
        ]
      : [],
    dates: retreats
      .filter((r) => r.end >= today)
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((r) => ({ ...r, programId: "awakening", nights, groupSizeMax })),
    itinerary: itinerary.map((d, i) => ({ id: `it${i}`, programId: "awakening", day: d.day, title: d.title, text: d.text })),
    whoPoints: [
      entry("w1", "You need a real break from screens", "Off the grid and unplugged: days of digital fasting and mindfulness."),
      entry("w2", "You want to go deeper", "Extended daily yoga, pranayama and meditation, and the philosophy behind them."),
      entry("w3", "You want to be held by nature", "River, jungle and garden, in a sanctuary where only nature sets the pace."),
    ],
    dayRhythm: [
      entry("d1", "Breath and stillness", "Pranayama and meditation as the jungle wakes around you.", { label: "First light", image: firstLight, imageAlt: "Meditating on the rocks beside a jungle waterfall" }),
      entry("d2", "Extended practice", "A long, unhurried yoga practice in the open-air shala.", { label: "Morning", image: morning, imageAlt: "A guest practising a handstand in the Avadiya shala, fields beyond" }),
      entry("d3", "Nourish", "Vegetarian food and herbal drinks, shared together in the garden.", { label: "Midday", image: midday, imageAlt: "Guests and the Avadiya team holding plates of food in the garden" }),
      entry("d4", "River and jungle", "Cool off at the river, walk barefoot through the jungle, meet the medicinal plants of the Ayurvedic garden. Or simply relax and just be.", {
        label: "Afternoon",
        image: afternoon,
        imageAlt: "A guest at the river beside the retreat",
      }),
      entry("d5", "Ritual and reflection", "Yoga philosophy, ritual and firelight as the day fades.", { label: "Dusk", image: dusk, imageAlt: "A fire ritual at the retreat after dark" }),
      entry("d6", "Unplugged", "No Wi-Fi, no screens. Just the stars and the sounds of the jungle.", { label: "Night", image: night, imageAlt: "Stars over the treetops at night" }),
    ],
    rituals: [
      entry("r1", "Puja ceremonies", "Take part in traditional ceremonies of flowers, fire and offering.", { image: puja, imageAlt: "A puja altar with flowers, fruit and offerings" }),
      entry("r2", "Karma yoga", "Give back by planting trees and supporting local causes.", { image: tree, imageAlt: "Two guests planting a young tree together" }),
      entry("r3", "Local traditions", "Share in Sri Lankan blessings and the warmth of the people who look after Avadiya.", { image: blessing, imageAlt: "An elder tying a blessing thread on a guest's wrist" }),
    ],
    bookingSteps: [
      entry("b1", "Message us", "Send a WhatsApp with the retreat dates and how many of you are coming."),
      entry("b2", "We confirm", "We check your place, answer your questions and explain how to pay."),
      entry("b3", "Meet at the temple", `We collect you from ${meetingPoint} and the retreat begins.`),
    ],
    journeys: journeys.map((j, i) => entry(`j${i}`, j.from, j.how, { label: j.time })),
    stayPhotos: [
      { src: house, alt: "The clay-and-tile retreat house among old trees and open fields", size: "large" },
      { src: hut, alt: "A thatched hut raised on wooden posts in the garden", size: "tall" },
      { src: bed, alt: "A simple bed with a mosquito net inside a wooden hut", size: "tall" },
      { src: lounge, alt: "A clay lounge with cushions, open to the garden", size: "wide" },
      { src: clay, alt: "Handmade clay walls with round windows and woven baskets", size: "wide" },
      { src: path, alt: "A stone path leading to the open-sided shala", size: "tall" },
      { src: nook, alt: "A quiet clay seating nook looking out to the trees", size: "tall" },
      { src: fields, alt: "Open green fields and trees around the retreat", size: "large" },
    ],
    foodPhotos: [
      { src: amma, alt: "Amma preparing coconut the traditional Sri Lankan way", size: "" },
      { src: coconut, alt: "Freshly grated coconut in a clay bowl", size: "" },
      { src: garden, alt: "Coconut palms and fruit trees in the retreat garden", size: "" },
    ],
    cardPhotos: [
      { src: hero, alt: "Guests resting among the roots of a giant tree at Avadiya", size: "" },
      { src: morning, alt: "A guest practising a handstand in the Avadiya shala, fields beyond", size: "" },
      { src: hut, alt: "A thatched hut raised on wooden posts in the garden", size: "" },
      { src: garden, alt: "Coconut palms and fruit trees in the retreat garden", size: "" },
      { src: puja, alt: "A puja altar with flowers, fruit and offerings", size: "" },
    ],
    faqs: retreatFaq,
  };
}
