import type { StaticImageData } from "next/image";
import { site } from "@/data/site";
import hatha from "@/public/images/ella/style-hatha.jpg";
import vinyasa from "@/public/images/ella/style-vinyasa.jpg";
import yin from "@/public/images/ella/style-yin.jpg";
import sivananda from "@/public/images/ella/style-sivananda.jpg";
import teaching from "@/public/images/ella/teaching.jpg";
import savasana from "@/public/images/ella/shala-savasana.jpg";

/** Prices shown on the Ella page. Add class packs or private sessions here when confirmed. */
export type PriceItem = {
  name: string;
  priceLkr: number;
  unit: string;
  description: string;
  featured?: boolean;
};

export const ellaPrices: PriceItem[] = [
  {
    name: "Drop-in class",
    priceLkr: site.prices.ellaDropInLkr,
    unit: "per class",
    description: "Any class on the timetable. Mats and props included.",
    featured: true,
  },
];

/** e.g. ["Cash (LKR)", "Card"]. Hidden while empty. */
export const paymentMethods: string[] = [];

/** true = walk-ins welcome, false = message first, null = not confirmed (page says "message us"). */
export const walkInsWelcome: boolean | null = null;

/** Walking directions from Ella town. Hidden while empty. */
export const walkingDirections = "";

/** Facilities such as showers, lockers, drinking water. Hidden while empty. */
export const facilities: string[] = [];

export const whatToBring = [
  "Comfortable clothes you can move freely in",
  "A water bottle",
  "Nothing else: mats and props are provided",
];

/** Class types, shown under "What we teach". Each timetable class belongs to one. Every class is the drop-in price. */
export type ClassStyleInfo = { id: string; name: string; text: string; img: StaticImageData; alt: string };

export const classStyles: ClassStyleInfo[] = [
  { id: "hatha", name: "Hatha", text: "Steady, mindful postures and breath. The foundation of every practice.", img: hatha, alt: "Triangle pose in the open-air shala" },
  { id: "vinyasa", name: "Vinyasa", text: "Breath-led flowing sequences that build heat, strength and focus.", img: vinyasa, alt: "Dancer pose against the green hills" },
  { id: "yin", name: "Yin", text: "Long, quiet holds that soften deep tissue and calm the mind.", img: yin, alt: "Students resting in a long forward fold" },
  { id: "sivananda", name: "Sivananda", text: "The classical sequence: sun salutations, twelve postures, relaxation.", img: sivananda, alt: "A teacher guiding students in shoulder stand" },
  { id: "authentic", name: "Authentic Yoga", text: "A traditional, well-rounded practice of postures, breath and relaxation.", img: teaching, alt: "A teacher guiding a student into a posture" },
  { id: "slow-flow", name: "Slow Flow", text: "Gentle, unhurried movement with the breath. A soft way to end the day.", img: savasana, alt: "Students resting in savasana at the end of class" },
];

/** Who teaches at the shala, shown as "Guided by …" on the class booking cards. */
export const ellaGuide = "the 1 World Yoga teachers";

/** How many days ahead guests can pick when booking a class. */
export const classBookingDaysAhead = 14;
