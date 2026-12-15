import type { StaticImageData } from "next/image";
import g0 from "@/public/images/gallery/ella-owy-yogashala-001.jpg";
import g1 from "@/public/images/gallery/ella-owy-yogashala-002.jpg";
import g2 from "@/public/images/gallery/ella-owy-yogashala-006.jpg";
import g3 from "@/public/images/gallery/ella-owy-yogashala-007.jpg";
import g4 from "@/public/images/gallery/ella-owy-yogashala-008.jpg";
import g5 from "@/public/images/gallery/ella-owy-yogashala-009.jpg";
import g6 from "@/public/images/gallery/ella-owy-groupyoga-004.jpg";
import g7 from "@/public/images/gallery/ella-owy-groupyoga-009.jpg";
import g8 from "@/public/images/gallery/ella-owy-groupyoga-011.jpg";
import g9 from "@/public/images/gallery/ella-owy-groupyoga-012.jpg";
import g10 from "@/public/images/gallery/practice-owy-yoga-001.jpg";
import g11 from "@/public/images/gallery/practice-owy-yoga-011.jpg";
import g12 from "@/public/images/gallery/practice-owy-yoga-012.jpg";
import g13 from "@/public/images/gallery/practice-owy-yoga-015.jpg";
import g14 from "@/public/images/gallery/practice-owy-yoga-019.jpg";
import g15 from "@/public/images/gallery/practice-owy-yoga-021.jpg";
import g16 from "@/public/images/gallery/practice-owy-yoga-037.jpg";
import g17 from "@/public/images/gallery/practice-owy-yoga-038.jpg";
import g18 from "@/public/images/gallery/practice-owy-yoga-043.jpg";
import g19 from "@/public/images/gallery/practice-owy-yoga-044.jpg";
import g20 from "@/public/images/gallery/practice-owy-yoga-049.jpg";
import g21 from "@/public/images/gallery/practice-owy-yoga-050.jpg";
import g22 from "@/public/images/gallery/practice-owy-yoga-052.jpg";
import g23 from "@/public/images/gallery/practice-owy-yoga-058.jpg";
import g24 from "@/public/images/gallery/kirtan-owy-kiritan-001.jpg";
import g25 from "@/public/images/gallery/kirtan-owy-kiritan-003.jpg";
import g26 from "@/public/images/gallery/kirtan-owy-kiritan-004.jpg";
import g27 from "@/public/images/gallery/kirtan-owy-kiritan-005.jpg";
import g28 from "@/public/images/gallery/kirtan-owy-kiritan-007.jpg";
import g29 from "@/public/images/gallery/kirtan-owy-soundhealing-001.jpg";
import g30 from "@/public/images/gallery/kirtan-owy-soundhealing-004.jpg";
import g31 from "@/public/images/gallery/kirtan-owy-soundhealing-005.jpg";
import g32 from "@/public/images/gallery/kirtan-owy-yogashala-010.jpg";
import g33 from "@/public/images/gallery/kirtan-owy-yogashala-011.jpg";
import g34 from "@/public/images/gallery/retreat-awd-riverbath-001.jpg";
import g35 from "@/public/images/gallery/retreat-awd-riverbath-004.jpg";
import g36 from "@/public/images/gallery/retreat-awd-treehug-001.jpg";
import g37 from "@/public/images/gallery/retreat-awd-treehug-005.jpg";
import g38 from "@/public/images/gallery/retreat-awd-accomodation-002.jpg";
import g39 from "@/public/images/gallery/retreat-awd-accomodation-003.jpg";
import g40 from "@/public/images/gallery/retreat-awd-accomodation-004.jpg";
import g41 from "@/public/images/gallery/retreat-awd-accomodation-008.jpg";
import g42 from "@/public/images/gallery/retreat-awd-accomodation-009.jpg";
import g43 from "@/public/images/gallery/retreat-awd-accomodation-026.jpg";
import g44 from "@/public/images/gallery/retreat-awd-accomodation-028.jpg";
import g45 from "@/public/images/gallery/retreat-awd-puja-002.jpg";
import g46 from "@/public/images/gallery/retreat-awd-puja-003.jpg";
import g47 from "@/public/images/gallery/retreat-awd-puja-005.jpg";
import g48 from "@/public/images/gallery/food-awd-accomodation-017.jpg";
import g49 from "@/public/images/gallery/food-awd-accomodation-018.jpg";
import g50 from "@/public/images/gallery/food-img-2613.jpg";
import g51 from "@/public/images/gallery/food-img-4091.jpg";
import g52 from "@/public/images/gallery/food-img-5252.jpg";
import g53 from "@/public/images/gallery/food-awd-garden-001.jpg";
import g54 from "@/public/images/gallery/people-owy-people-001.jpg";
import g55 from "@/public/images/gallery/people-owy-people-004.jpg";
import g56 from "@/public/images/gallery/people-owy-people-008.jpg";
import g57 from "@/public/images/gallery/people-awd-treeplanting-005.jpg";
import g58 from "@/public/images/gallery/people-awd-treeplanting-006.jpg";
import g59 from "@/public/images/gallery/people-awd-guests-001.jpg";
import g60 from "@/public/images/gallery/people-img-7442.jpg";
import g61 from "@/public/images/gallery/people-img-7659.jpg";
import g62 from "@/public/images/gallery/people-owy-animals-003.jpg";

export const galleryCategories = [
  { id: "all", label: "All" },
  { id: "ella", label: "Ella shala" },
  { id: "retreat", label: "Retreat" },
  { id: "practice", label: "Practice" },
  { id: "kirtan", label: "Kirtan & sound" },
  { id: "food", label: "Food & garden" },
  { id: "people", label: "People" },
] as const;

export type GalleryCategory = Exclude<(typeof galleryCategories)[number]["id"], "all">;
export type GalleryItem = { src: StaticImageData; alt: string; category: GalleryCategory; caption?: string };

/**
 * Gallery photos. To add one: put the original in scripts/image-manifest.mjs, run
 * `node scripts/prepare-images.mjs`, then import it here with real alt text.
 */
export const gallery: GalleryItem[] = [
  { src: g0, category: "ella", alt: "A stone path with railings winding through tropical plants to the Ella shala" },
  { src: g1, category: "ella", alt: "Stone steps and a fallen log in the jungle garden below the shala" },
  { src: g2, category: "ella", alt: "Red yoga mats laid out on the wooden floor of the open-air shala" },
  { src: g3, category: "ella", alt: "An earth path between giant ferns and trees leading up to the shala" },
  { src: g4, category: "ella", alt: "The wooden shala deck under a thatched roof, looking out to the hills" },
  { src: g5, category: "ella", alt: "Potted anthuriums on the shala deck, with mist in the forest beyond" },
  { src: g6, category: "ella", alt: "A group class in Downward Dog under the thatched roof" },
  { src: g7, category: "ella", alt: "Students resting in savasana across the shala floor" },
  { src: g8, category: "ella", alt: "A teacher guiding a class lying in relaxation, the jungle all around" },
  { src: g9, category: "ella", alt: "A full class sitting on their mats in the open-air shala" },
  { src: g10, category: "practice", alt: "A smiling practitioner in a wide-legged forward fold" },
  { src: g11, category: "practice", alt: "A practitioner in a one-legged arm balance on the shala deck" },
  { src: g12, category: "practice", alt: "Dancer's pose on the deck, trees and hills behind" },
  { src: g13, category: "practice", alt: "Two practitioners mirroring each other in Dancer's pose, palms touching" },
  { src: g14, category: "practice", alt: "A teacher adjusting a student in a side bend during class" },
  { src: g15, category: "practice", alt: "A teacher guiding a student into a twist" },
  { src: g16, category: "practice", alt: "Warrior III silhouetted against a sunset over the water" },
  { src: g17, category: "practice", alt: "A shoulder stand silhouetted against the setting sun" },
  { src: g18, category: "practice", alt: "Triangle pose on the shala deck, reaching up towards the roof" },
  { src: g19, category: "practice", alt: "A backbend under the thatched roof, backlit by morning light" },
  { src: g20, category: "practice", alt: "Meditating on the rocks beside a small jungle waterfall" },
  { src: g21, category: "practice", alt: "A headstand in a shallow rock pool, reflected in the water" },
  { src: g22, category: "practice", alt: "Bow pose on a mat, hills and clouds beyond the deck" },
  { src: g23, category: "practice", alt: "A handstand on the river rocks beside a rushing stream" },
  { src: g24, category: "kirtan", alt: "Two women in prayer pose seated together on the shala deck" },
  { src: g25, category: "kirtan", alt: "A kirtan circle at night around a candle-lit flower mandala" },
  { src: g26, category: "kirtan", alt: "Singing kirtan with harmonium and drum on the shala floor at night" },
  { src: g27, category: "kirtan", alt: "A large group smiling together after a kirtan evening" },
  { src: g28, category: "kirtan", alt: "Hands resting on knees in a candle-lit meditation circle" },
  { src: g29, category: "kirtan", alt: "Musicians with drums around a mandala of flowers and candles" },
  { src: g30, category: "kirtan", alt: "Friends gathered with a frame drum after a sound evening" },
  { src: g31, category: "kirtan", alt: "A sound journey: singing bowls played over guests lying on mats" },
  { src: g32, category: "kirtan", alt: "A flower mandala of yellow, purple and white blossoms with brass statues" },
  { src: g33, category: "kirtan", alt: "Close-up of fresh flowers arranged into a mandala on the wooden floor" },
  { src: g34, category: "retreat", alt: "The river at Avadiya, framed by tall trees" },
  { src: g35, category: "retreat", alt: "A guest crouching on a rock to touch the river" },
  { src: g36, category: "retreat", alt: "A guest bowing at the foot of a giant tree" },
  { src: g37, category: "retreat", alt: "Two guests resting among the roots of a giant tree" },
  { src: g38, category: "retreat", alt: "A thatched shelter with wooden benches in the retreat garden" },
  { src: g39, category: "retreat", alt: "A thatched hut raised on wooden posts among palm trees" },
  { src: g40, category: "retreat", alt: "Stars over the treetops on a clear night" },
  { src: g41, category: "retreat", alt: "Open green fields and trees around the retreat, cattle grazing" },
  { src: g42, category: "retreat", alt: "The clay-and-tile retreat house among old trees" },
  { src: g43, category: "retreat", alt: "A clay lounge with cushions, open to the garden" },
  { src: g44, category: "retreat", alt: "A stone path leading to the open-sided shala" },
  { src: g45, category: "retreat", alt: "A puja altar with flowers, limes and offerings" },
  { src: g46, category: "retreat", alt: "A priest beside a fire offering at a night puja" },
  { src: g47, category: "retreat", alt: "A fire ritual lighting up the retreat after dark" },
  { src: g48, category: "food", alt: "Freshly grated coconut in a clay bowl" },
  { src: g49, category: "food", alt: "Amma preparing coconut the traditional Sri Lankan way" },
  { src: g50, category: "food", alt: "Picking herbs in the organic garden" },
  { src: g51, category: "food", alt: "A broad old tree with a stone cairn at its foot" },
  { src: g52, category: "food", alt: "White flowers of a medicinal plant in the Ayurvedic garden" },
  { src: g53, category: "food", alt: "Coconut palms and fruit trees in the retreat garden" },
  { src: g54, category: "people", alt: "Two teachers greeting with folded hands on the steps of the shala" },
  { src: g55, category: "people", alt: "Meditating in white on a bed of pine needles in the forest" },
  { src: g56, category: "people", alt: "A happy selfie of three friends under prayer flags" },
  { src: g57, category: "people", alt: "Two guests planting a young tree together" },
  { src: g58, category: "people", alt: "A guest planting a sapling in the fields" },
  { src: g59, category: "people", alt: "Guests and the team holding plates of food in the garden" },
  { src: g60, category: "people", alt: "Balancing a tall stack of stones in the forest" },
  { src: g61, category: "people", alt: "Guests and a child planting a young tree together" },
  { src: g62, category: "people", alt: "Feeding a young bull in the fields at sunset" },
];

/**
 * Short videos, hosted on YouTube (unlisted is fine). Paste the video id from the link,
 * e.g. https://youtu.be/AbC123 → "AbC123". The section stays hidden while this is empty.
 */
export const galleryVideos: { youtubeId: string; title: string }[] = [];
