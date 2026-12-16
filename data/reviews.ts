/**
 * Real guest reviews only, copied word for word from Google or TripAdvisor.
 * Each review belongs to one listing: "ella" (1 World Yoga) or "retreat" (Avadiya).
 * A page's review cards stay hidden until it has at least one review here;
 * the "See all Google reviews" button always shows.
 */
export type Listing = "ella" | "retreat";

export type Review = {
  listing: Listing;
  quote: string;
  name: string;
  /** Star rating from Google, 1–5. */
  rating?: number;
  country?: string;
  /** As shown on Google when copied (Dec 2026), e.g. "2 months ago". */
  when?: string;
  source: "Google" | "TripAdvisor";
  href?: string;
};

/** Where "See all Google reviews" sends people for each listing. */
export const googleReviewsUrl: Record<Listing, string> = {
  ella:
    "https://www.google.com/search?q=1+world+yoga+google+review&rlz=1C5CHFA_enLK1176LK1176&oq=1+world+yoga+google+&gs_lcrp=EgZjaHJvbWUqBwgBECEYoAEyBggAEEUYOTIHCAEQIRigATIHCAIQIRiPAjIHCAMQIRiPAtIBCDg0NjNqMGo3qAIAsAIA&sourceid=chrome&source=chrome.ob&ie=UTF-8#sv=CAESzQEKuQEStgEKd0FERGJXZWJqLTNNRHZqazU5TjJ3QkY3YVNLWnJROHl5bXBCOU1UR3VSQTJCdUtNN3o1NXpfbW96Z0VVcGJHaEhZbEZNazBrc0VNbkRBeGhMWmhDNWNDTGNqVmNUblFKdmtmNWx2UXh4VllkZEVHbVFZWXpxTFlvEhdxanNpYS1udkU4S1ZodmNQOF8tMXlBVRoiQUhOMEU3RUgxekgxVkpTdDR5N0drU3lQUUREZ1dCb2N3dxIEODA1MRoBMyoAMAA4AUAAGAAg-LOGsgk6AEoCEAE",
  retreat:
    "https://www.google.com/search?q=avadiya+google+review&sca_esv=9b3bd6db61c3ce4b&rlz=1C5CHFA_enLK1176LK1176&sxsrf=AKL5yDgEbrJCguBKBo_rm_bGWPBg1fzbEA%3A1797405542665&ei=Zjsia6aHKLSnhvcP9JK34AE&biw=1710&bih=952&uact=5&oq=avadiya+google+review&gs_lp=Egxnd3Mtd2l6LXNlcnAiFWF2YWRpeWEgZ29vZ2xlIHJldmlldzIFECEYoAFIizVQ5wRYkDNwAXgBkAEAmAGLAqAB1xWqAQUwLjkuNbgBA8gBAPgBAZgCD6ACrRbCAgoQABhHGNYEGLADwgIXEC4Y3AYYuAYY2gYY2AIYyAMYsAPYAQHCAgYQABgeGArCAgYQABgFGB7CAgUQABjvBcICCBAAGIAEGKIEwgIHEAAYgAQYDcICBxAuGIAEGA3CAgcQIRgKGKABmAMAiAYBkAYIugYECAEYGZIHBTEuOS41oAfEJ7IHBTAuOS41uAepFsIHBTAuOS42yAcqgAgB&sclient=gws-wiz-serp#sv=CAESzQEKuQEStgEKd0FERGJXZVloNVFjZFNIUTdjcWM3TDFXU1NpVjllZEVvMUxQVHZHaUtNalVWTjllbVdhQjhkMGVPaUdFSUJoWUhuQjEwYWFuZ1lsNTRWOUJ6YkRhcWp3UVE3MlpIM1VnOTdRVERSN2xwTzhaeEhoQXd3Q0hGV0hZEhdmRHNpYTRDa0pLS3JodmNQenQyNGtBRRoiQUhOMEU3R3g4QjdGdGVMV0YxMzc1WUpkNGs3R09rSGZEdxIEODA1MRoBMyoAMAA4AUAAGAAgp8CRnwY6AEoCEAE",
};

/**
 * Add each review as an object, for example:
 * { listing: "ella", rating: 5, name: "Jane D.", when: "a month ago", source: "Google",
 *   quote: "Exact text from Google…" },
 */
export const reviews: Review[] = [
  {
    listing: "retreat",
    name: "aida anton parra",
    rating: 5,
    when: "a month ago",
    source: "Google",
    href: "https://share.google/mkzVM7Mv9Mj4fzpZH",
    quote: "Our experience at Avadiya retreat was the best! We stayed 4 days sorrunded by jungle and good vibes. Thanks to the family in avadiya, you are building a very beautiful and necessari project!!\nIf you have the chance to go GO and discover this beautiful place!!",
  },
  {
    listing: "retreat",
    name: "ConnectingLk Studios 24/7",
    rating: 5,
    when: "Edited 7 months ago",
    source: "Google",
    href: "https://share.google/uqVXbh9ZDBiErmBrc",
    quote: "A Peaceful Sanctuary in the Heart of Nature 🌿\n\nMy experience at Avadiya Yoga Retreat and Ashram in Okkampitiya was truly unforgettable. From the moment I arrived, I felt a deep sense of calm and connection with nature. Surrounded by lush greenery, fresh air, and the soothing sounds of birds, this place offers the perfect escape from the busy world.\n\nThe atmosphere is incredibly peaceful and welcoming, making it ideal for anyone looking to relax, reflect, and recharge. The yoga sessions were both grounding and inspiring, suitable for all levels, and guided with genuine care and mindfulness. The instructors bring a beautiful balance of discipline and compassion to every session.\n\nWhat stood out most was the sense of community and authenticity. The staff and hosts make you feel like family, and their dedication to creating a nurturing environment is evident in every detail. The food was fresh, healthy, and prepared with love perfectly complementing the holistic experience.\n\nWhether you’re seeking spiritual growth, inner peace, or simply a quiet retreat in nature, Avadiya is a hidden gem in Sri Lanka that I would highly recommend.\n\nI left feeling refreshed, centered, and truly grateful. I will definitely return again.",
  },
  {
    listing: "retreat",
    name: "Dogs of Ella e.V.",
    rating: 5,
    when: "6 months ago",
    source: "Google",
    href: "https://share.google/1l3MdbSS9XG1wL6Mm",
    quote: "Avadiya. A place where you reconnect with nature and your inner self.\n\nDisconnected from the virtual world and surrounded by the raw beauty of Sri Lanka, you are given the opportunity to experience the peace and contentment that already exist within you.\n\nThe day begins with a healthy breakfast drink called *Kanda*, made from fresh herbs gathered from the garden, a nourishing way to start the morning. This is followed by yoga, meditation, and philosophy classes. We planted trees, a beautiful way of giving back to Mother Nature, and enjoyed mindful barefoot walks through the jungle.\n\nA crystal clear river flowing through the land invites you to bathe in nature, while organic meals are prepared from ingredients grown in the garden. And whenever you feel like a snack, you can simply pick a starfruit or mango straight from the tree.\n\nWe were also fortunate enough to witness elephants at sunset in their natural habitat, a truly unforgettable experience. The days ended around a beautiful bonfire, playing the ukulele and sharing meaningful conversations about life.\n\nStaying at Avadiya was a special experience, a time to find grounding, connection, and inner peace. Perhaps these are among the greatest gifts we can strive for in life.",
  },
  {
    listing: "retreat",
    name: "Liam Drinkwater",
    rating: 5,
    when: "6 months ago",
    source: "Google",
    href: "https://share.google/SrOpn6ClVLl4X77IZ",
    quote: "⭐⭐⭐⭐⭐\nAfter four days at Avadiya's Jungle Reset Retreat, I left feeling calmer, clearer, and more connected than I had in a long time.\n\nHidden away on a remote property near Okkampitiya, this is far more than just a mindfulness retreat—it's an opportunity to completely disconnect from the noise of everyday life and reconnect with yourself, nature, and the present moment, especially given there was no internet and no phone service on site, which helped me immerse in the experience much better! From the moment I arrived, the peaceful surroundings, birdsong, and grounded pace of life made it easy to leave the outside world behind.\n\nThe daily schedule struck a perfect balance between activity and stillness. Each day included yoga, meditation, dips in the river, Buddhist teaching classes mindful practices, and plenty of opportunities to simply be present, which was all done very flexibly. Whether sitting quietly in meditation, walking barefoot through nature, or sharing conversations with fellow participants, every experience felt meaningful and grounding.\n\nWhat really stood out was the authenticity of the retreat. Nothing felt forced or commercial. The facilitators genuinely cared about creating a welcoming, supportive environment where everyone could participate at their own pace, regardless of experience level. Whether you're completely new to yoga and meditation or have been practising for years, you'll feel comfortable here.\n\nThe food was super local and authentic, natural, healthy, and delicious, perfectly complementing the retreat experience. Combined with the off-grid natural farming and jungle surroundings, it helped create a genuine sense of reset—exactly as the retreat promises.\n\nIf you're looking for luxury and first world creature comforts, this probably isn't the retreat for you. You'll be sleeping in open air bungalows, with mosquito nets, and no fans and no A/C, but you'll adapt, and getting to sleep at night was surprisingly more easy and comfortable than expected! Keeping everything as natural and \"Earthy\" as possible, that was the whole point! But if you're looking for peace, perspective, personal growth, meaningful connection, and a chance to step away from modern distractions for a few days, going to Avadiya was something truly special. I arrived needing a break and left feeling refreshed, re-energised, and carrying lessons that I'll take with me long after leaving.",
  },
  {
    listing: "ella",
    name: "Marcus Lemke",
    rating: 5,
    when: "a month ago",
    source: "Google",
    href: "https://share.google/bC4ueqZB75FbJOjMS",
    quote: "An absolute highlight of our time in Ella!\nWe loved this place so much that we ended up going 3 times during our stay. The beautiful bamboo shala provides an incredibly authentic and special atmosphere. Each session is a full 90 minutes long, offering a perfect mix of breathwork, deep stretching, and a wonderfully relaxing flow. Antonio and Christina are excellent teacher, full of peace and kindness.\nHighly recommended for anyone looking for a truly authentic yoga experience in Ella!",
  },
  {
    listing: "ella",
    name: "Neha Ramwani",
    rating: 5,
    when: "2 weeks ago",
    source: "Google",
    href: "https://share.google/hYzwTJGnyHK8NWJbG",
    quote: "An absolutely beautiful and soul enriching experience! 🧘‍♀️✨\nYoga with such an amazing teacher Christina was truly special. The sessions were not just about postures and flexibility but also about finding balance, connecting with yourself, and experiencing inner peace.\nYour patience, positive energy, guidance and passion for teaching made every session feel so welcoming and inspiring. You have a beautiful way of making everyone feel comfortable while encouraging them to explore their own potential.\nLeaving each session feeling lighter, calmer and more connected. Truly grateful for this wonderful experience.",
  },
  {
    listing: "ella",
    name: "Mali",
    rating: 5,
    when: "2 weeks ago",
    source: "Google",
    href: "https://share.google/yQhXTjgjKd9nRVz6l",
    quote: "Excellent yoga class! I am a beginner at yoga, so I was a little nervous before my Vinyasa class but I had a great time! Christina was calming and attentive. The environment up in the trees was also very pleasant (although I did get a couple bug bites!). Thank you, Christina!",
  },
  {
    listing: "ella",
    name: "C. Lepine",
    rating: 5,
    when: "a month ago",
    source: "Google",
    href: "https://share.google/h4xb0YNGR0OEF8mFq",
    quote: "Thank you very much for the beautiful set-up on a rainy day in Ella. Christina’s yoga class was very professional and sensitive. You can feel that she teaches with a deep understanding of the wisdom behind yoga (I’ve been attending yoga classes for more than 10 years, so this is my personal feeling). Antonio’s sound healing session afterwards was a wonderful complement, with his soft voice and deep understanding of music. And the frogs in the background, alongside the rain, made it all even more special. 🌸🌿🐸",
  },
];

export const reviewsFor = (listing: Listing) => reviews.filter((r) => r.listing === listing);
