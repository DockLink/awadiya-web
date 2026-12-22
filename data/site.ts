/**
 * Single source of truth for brand and contact details.
 * Header, footer, WhatsApp buttons and structured data all read from here.
 */
export const site = {
  name: "Avadiya",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://avadiya.com",
  tagline: "One vision · Two destinations",
  description:
    "Avadiya, meaning “awakening”: daily yoga at 1 World Yoga in Ella and off-grid spiritual retreats in the jungle of Maligawila, Sri Lanka.",

  phoneDisplay: "+94 77 712 3511",
  phoneHref: "tel:+94777123511",
  /** International format, digits only, for wa.me links. */
  whatsapp: "94777123511",
  email: "avadiya@gmail.com",
  replyTime: "We usually reply within 24 hours, Sri Lanka time.",

  /**
   * Business details shown on /contact-details, which OnePay checks for merchant approval.
   * Addresses should match the full street addresses on the business registration (no P.O. Box).
   */
  business: {
    name: "Avadiya / 1 World Yoga",
    email: "1worldyoga.hostel@gmail.com",
    addresses: [
      { name: "1 World Yoga", address: "Wellawaya Road, Ella, Sri Lanka", use: "Daily classes" },
      { name: "Avadiya Spiritual Retreat", address: "Maligawila, Okkampitiya, Sri Lanka", use: "Retreats" },
    ],
  },

  locations: {
    ella: {
      name: "1 World Yoga Ella",
      short: "1 World Yoga",
      area: "Ella",
      street: "Wellawaya Road",
      locality: "Ella",
      country: "LK",
      hours: "Classes daily at 9 am, 4 pm & 6:30 pm",
      directions: "https://www.google.com/maps/search/?api=1&query=V2FX%2BP3%20Ella%2C%20Sri%20Lanka",
    },
    retreat: {
      name: "Avadiya Spiritual Retreat",
      short: "Avadiya Spiritual Retreat",
      area: "Maligawila",
      street: "Monaragala District",
      locality: "Maligawila",
      country: "LK",
      hours: "By reservation",
      directions: "https://www.google.com/maps/search/?api=1&query=Maligawila%20Buddha%20Statue%2C%20Sri%20Lanka",
    },
  },

  social: {
    instagram: "https://www.instagram.com/avadiya_srilanka/",
    facebook: "https://www.facebook.com/profile.php?id=61586339512370",
    youtube: "https://www.youtube.com/@yogatutorial",
    tripadvisor: "", // add when available
  },

  /** Google review links. Label each once you know which listing it is. */
  googleReviews: [
    { label: "Google reviews", href: "https://share.google/nDx5ERcCDUALKIXEb" },
    { label: "Google reviews", href: "https://share.google/aqHdhTm9EE22jvGJF" },
    { label: "Google reviews", href: "https://share.google/EEwtc0jEWCVdyPkDh" },
    { label: "Google reviews", href: "https://share.google/2KVLOVFAhJ2aQ8qnF" },
  ],

  /** Form endpoint for the newsletter (Mailchimp, Brevo, Formspree…). Footer hides the form until set. */
  newsletterAction: process.env.NEXT_PUBLIC_NEWSLETTER_ACTION ?? "",

  nav: [
    { label: "Ella Classes", href: "/ella-yoga-classes" },
    { label: "Retreats", href: "/retreats" },
    { label: "Our Story", href: "/our-story" },
    { label: "Gallery", href: "/gallery" },
    { label: "Donate", href: "/donate" },
    { label: "Contact", href: "/contact" },
  ],

  prices: {
    ellaDropInLkr: 3500,
    retreatFromUsd: 250,
  },

  /**
   * Bank account for donations, shown on /donate. Leave accountNumber empty to
   * hide the details; donors are then asked to message us for them.
   */
  donationBank: {
    accountName: "",
    bank: "",
    branch: "",
    accountNumber: "",
  },
} as const;

/** Policy and business pages: footer links, cross-links and the sitemap. */
export const legalPages = [
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Return Policy", href: "/return-policy" },
  { label: "Contact Details", href: "/contact-details" },
] as const;
