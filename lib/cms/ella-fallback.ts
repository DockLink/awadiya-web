/**
 * Ella content from the files in data/. Used when Supabase isn't configured or can't be reached,
 * so the page never shows empty. Keep in step with prisma/seed/ella.sql.
 */
import { site } from "@/data/site";
import { classBookingDaysAhead, classStyles, ellaGuide, ellaPrices, facilities, paymentMethods, walkInsWelcome, walkingDirections, whatToBring } from "@/data/ella";
import { ellaFaq } from "@/data/faq";
import { schedule } from "@/data/schedule";
import { teachers } from "@/data/teachers";
import { formatLkr } from "@/lib/format";
import type { EllaContent, EllaSectionKey, Section } from "@/lib/cms/ella-types";
import hero from "@/public/images/ella/hero.jpg";
import teaching from "@/public/images/ella/teaching.jpg";
import shalaMats from "@/public/images/ella/shala-mats.jpg";
import shalaView from "@/public/images/ella/shala-view.jpg";
import shalaMist from "@/public/images/ella/shala-mist.jpg";
import shalaPath from "@/public/images/ella/shala-path.jpg";
import shalaGarden from "@/public/images/ella/shala-garden.jpg";
import shalaSavasana from "@/public/images/ella/shala-savasana.jpg";
import river from "@/public/images/home/interlude.jpg";

const s = (p: Partial<Section>): Section => ({ eyebrow: "", title: "", intro: "", image: null, message: "", visible: true, ...p });
const joinMessage = "Hi, I'd like to join a class on ";

const sections: Record<EllaSectionKey, Section> = {
  hero: s({
    eyebrow: "1 World Yoga · Ella",
    title: "Daily yoga in Ella",
    intro: "Three classes a day, 9 am, 4 pm and 6:30 pm, in an open-air shala among the hills and tea gardens.",
    image: { src: hero, alt: "A full yoga class in the open-air shala at 1 World Yoga, surrounded by jungle", position: "50% 45%" },
    message: joinMessage,
  }),
  reviews: s({ title: "What our students say" }),
  book: s({
    eyebrow: "Book a class",
    title: "Choose your day and class time",
    intro: "Every class is a drop-in, all levels welcome. Choose the class time that fits your plans in Ella, then your day.",
  }),
  styles: s({ eyebrow: "What we teach", title: "Authentic yoga traditions", intro: "Small groups and experienced teachers, in a beautiful natural setting." }),
  schedule: s({ eyebrow: "Class schedule", title: "Weekly timetable", intro: "Three classes every day. All times are Sri Lanka time; each class is 90 minutes." }),
  events: s({
    eyebrow: "Special classes",
    title: "Workshops & special sessions",
    intro: "One-off classes on set dates. Message us to save your spot.",
    message: "Hi, I'd like to join ",
  }),
  prices: s({ eyebrow: "Prices", title: "Drop in, or save with a class pass", intro: "Pay as you go for a single class, or ask us about a class pass if you'd like to practise more often." }),
  passes: s({
    eyebrow: "Class passes",
    title: "Practising more often?",
    intro: "Our class passes give you a discount on the drop-in rate. Prices change with the season, so message us for today's pass prices.",
    message: "Hi, I'd like to know about your class passes. ",
  }),
  join: s({
    eyebrow: "How to join",
    title: "Three easy steps",
    image: { src: teaching, alt: "A teacher guiding a student into a posture", position: "50% 35%" },
    message: joinMessage,
    visible: false,
  }),
  teachers: s({ eyebrow: "Teachers", title: "Meet your teacher" }),
  shala: s({
    eyebrow: "The shala",
    title: "An open-air shala in the trees",
    intro: "A wooden deck under a thatched roof, open to the hills and tea gardens of Ella. Tap a photo to look around.",
  }),
  find: s({ eyebrow: "Find us", title: "On Wellawaya Road, Ella", image: { src: shalaView, alt: "The shala at 1 World Yoga, Ella", position: "" } }),
  faq: s({ eyebrow: "Before you book", title: "Class questions", intro: "Anything else? Send us a message on WhatsApp, we're happy to help." }),
  crosssell: s({
    eyebrow: "Want to go deeper?",
    title: "Go off the grid at Avadiya",
    intro: "Daily practice, river, jungle and garden in Maligawila.",
    image: { src: river, alt: "The jungle river beside the Avadiya retreat", position: "50% 85%" },
    message: "Explore the retreat",
  }),
  band: s({ title: "See you on the mat", message: joinMessage }),
};

export function ellaFallback(): EllaContent {
  const price = site.prices.ellaDropInLkr;
  return {
    source: "fallback",
    settings: {
      openHours: "9:00 am – 8:00 pm",
      dropInPriceLkr: price,
      walkInsWelcome,
      addressLine: `${site.locations.ella.street}, ${site.locations.ella.locality}`,
      plusCode: "V2FX+P3 Ella",
      mapQuery: "V2FX+P3 Ella, Sri Lanka",
      directionsUrl: site.locations.ella.directions,
      walkingDirections,
      whatToBring,
      facilities,
      paymentMethods,
      bookingDaysAhead: classBookingDaysAhead,
      guideText: ellaGuide,
      maxGuests: 10,
      classCapacity: 25,
      seoTitle: "Yoga Classes in Ella, Sri Lanka | 1 World Yoga",
      seoDescription: `Yoga classes in Ella every day at 9 am, 4 pm and 6:30 pm: Vinyasa, Hatha, Yin, Sivananda and more in an open-air shala on Wellawaya Road. All levels, mats provided. Drop-in ${formatLkr(price)}.`,
    },
    sections,
    quickFacts: [
      { id: "qf1", title: "All levels", text: "Variations for every posture" },
      { id: "qf2", title: "Mats & props provided", text: "Just bring yourself" },
      { id: "qf3", title: "Rain or shine", text: "The shala stays dry" },
    ],
    joinSteps: [
      { id: "js1", title: "Pick a class", text: "Choose a time that suits your day in Ella." },
      { id: "js2", title: "Message us", text: "Send a quick WhatsApp with the day and time, and we'll confirm your class." },
      { id: "js3", title: "Arrive a little early", text: "Come 10 minutes before class to settle in. Mats and props are ready for you." },
    ],
    styles: classStyles.map((c) => ({ id: c.id, slug: c.id, name: c.name, description: c.text, image: c.img, imageAlt: c.alt, bookable: true })),
    sessions: schedule.map((c) => ({ id: c.id, name: c.name, style: c.style, days: c.days, time: c.time, durationMin: c.durationMin, level: c.level, bookable: true })),
    events: [],
    closures: [],
    prices: ellaPrices.map((p, i) => ({ id: `p${i}`, name: p.name, priceLkr: p.priceLkr, unit: p.unit, description: p.description, featured: Boolean(p.featured) })),
    teachers: teachers.map((t, i) => ({ id: `t${i}`, name: t.name, role: t.role, bio: t.bio, styles: t.styles ?? [], photo: t.photo, photoAlt: t.photoAlt })),
    shalaPhotos: [
      { src: shalaMats, alt: "Mats laid out in the empty open-air shala, ready for class", size: "large" },
      { src: shalaMist, alt: "The edge of the shala on a misty morning, potted plants on the wooden deck", size: "tall" },
      { src: shalaView, alt: "The thatched shala opening onto green hills and prayer flags", size: "" },
      { src: shalaPath, alt: "A stone path winding through the jungle garden to the shala", size: "" },
      { src: shalaSavasana, alt: "Students resting in savasana at the end of class", size: "wide" },
      { src: shalaGarden, alt: "The garden path below the shala, lush with ferns and palms", size: "wide" },
    ],
    faqs: ellaFaq,
  };
}
