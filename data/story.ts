/**
 * Our Story content. Text is taken from the current avadiya.com About page.
 * Replace with Christina's own words when they arrive. Empty values stay hidden.
 */

/** A line in Christina's own voice for the opening. Hidden while empty. */
export const openingQuote = "";

export const story = [
  "Avadiya means “awakening”. It began with years of hosting travellers, wellness seekers and yoga practitioners in Sri Lanka: sharing practice, food and conversation with people from all over the world.",
  "In Ella, that became 1 World Yoga, a welcoming open-air shala for daily classes, sound journeys, retreats and wellness experiences. It grew into a much-loved, highly rated space for travellers and local participants alike.",
  "As the shala grew, so did a bigger idea: a long-term eco-village and retreat, where people of different cultures could gather, learn and live more mindfully, closer to nature.",
  "Avadiya is that next step. In the natural landscapes of historic Maligawila, it brings together yoga, meditation, mindful living, cultural exchange and sustainable practice, in a place where wellbeing, community and care for the land meet.",
];

/** Add a year to any step once confirmed, e.g. year: "2019". */
export const milestones: { year?: string; title: string; text: string }[] = [
  { title: "Hosting travellers", text: "Years of welcoming yoga practitioners and wellness seekers in Sri Lanka." },
  { title: "1 World Yoga, Ella", text: "An open-air shala for daily classes and sound journeys becomes a much-loved part of Ella." },
  { title: "Avadiya, Maligawila", text: "An off-grid retreat and eco-village in the jungle of the deep south." },
  { year: "January 2027", title: "Ravana Falls", text: "The next Avadiya space, opening near Ravana Falls." },
];

export const vision =
  "To create a sustainable and inspiring environment where local and international communities can come together through wellbeing, nature, cultural exchange and conscious living.";

export const mission = [
  "Create meaningful experiences that support physical, mental, and emotional wellbeing.",
  "Foster authentic connections between people, nature, and local culture.",
  "Encourage sustainable living practices and environmental responsibility.",
  "Provide opportunities for learning, personal growth, and community engagement.",
  "Support local communities through collaboration, education, and responsible tourism.",
];

export const values = [
  { name: "Awareness", text: "Living with greater presence and understanding." },
  { name: "Nature", text: "Respecting and protecting the natural environment." },
  { name: "Community", text: "Building meaningful relationships and cultural exchange." },
  { name: "Sustainability", text: "Supporting long-term ecological and social wellbeing." },
  { name: "Wellbeing", text: "Encouraging balance of body, mind, and lifestyle." },
  { name: "Growth", text: "Creating opportunities for learning and personal development." },
];

/**
 * The people. `photo` is optional: only add one once the person has confirmed it shows them.
 * Without a photo, a monogram is shown.
 */
export const people: { name: string; role: string; text: string; photo?: "christina" }[] = [
  {
    name: "Christina",
    role: "Lead Yoga Teacher & Facilitator",
    text: "Christina leads the yoga and wellness programmes at 1 World Yoga and Avadiya, guiding classes, retreats and immersive experiences that support balance, self-awareness and wellbeing for practitioners of all levels.",
    photo: "christina",
  },
  {
    name: "Chaminda",
    role: "Founder of Avadiya · Co-founder of 1 World Yoga",
    text: "Chaminda’s vision is to create spaces in Sri Lanka that bring together nature, wellbeing, cultural exchange and conscious living through meaningful experiences.",
  },
];
