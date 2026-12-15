# Page plan — Gallery (`/gallery`)

**Visitor:** browsing, often from Instagram; wants to *see* the place before trusting it.
**Job:** proof — real people, real place — and a nudge to book.
**Rule:** launches with 24+ strong photos. We have ~180 usable, so this page can be built now.

## SEO

- Title: `Gallery — Yoga in Ella & Jungle Retreats | Avadiya`
- Description: `Photos from the open-air shala at 1 World Yoga Ella and the Avadiya jungle retreat: yoga, kirtan, sound journeys, river, garden and food.`
- Every image has descriptive alt text (also helps Google Images).

## Sections

| # | Section | Content |
|---|---|---|
| 1 | **Intro** | No hero photo — the grid is the hero. Eyebrow "Gallery", H1 "Life at Avadiya", one line. Header stays solid on this page. |
| 2 | **Filters** | Chips: All · Ella shala · Retreat · Practice · Kirtan & sound · Food & garden · People. URL updates (`?c=retreat`) so filtered views can be shared. |
| 3 | **Photo grid** | Masonry (CSS columns: 2 on mobile, 3 tablet, 4 desktop). Click → Lightbox: full screen, arrows/swipe, counter "12 / 48", caption, Esc closes. |
| 4 | **Video** | 1–3 short clips hosted on YouTube (unlisted is fine) and shown with a click-to-play facade (thumbnail first, player loads on tap). Source: `04_OWY_Yoga_/OWY_YOGA_IMG_048.mov` + the 26–29 Nov retreat shoot. |
| 5 | **Instagram** | "More on Instagram @avadiya_srilanka" with button. No live feed embed (slow, breaks when tokens expire). |
| 6 | **Booking band** | Default message. |

## Photo selection (first 48, by category)

| Category | Files |
|---|---|
| Ella shala | `OWY_YOGASHALA_IMG_001`, `_002`, `_006`, `_007`, `_008`, `_009`; `OWY_GROUPYOGA_IMG_004`, `_009`, `_011`, `_012` |
| Practice | `OWY_YOGA_IMG_001`, `_011`, `_012`, `_015`, `_019`, `_021`, `_037`, `_038`, `_043`, `_044`, `_049`, `_050`, `_052`, `_058` |
| Kirtan & sound | `OWY_KIRITAN_IMG_001`, `_003`, `_004`, `_005`, `_007`; `OWY_SOUNDHEALING_IMG_001`, `_004`, `_005`; `OWY_YOGASHALA_IMG_010`, `_011` |
| Retreat | `AWD_RIVERBATH_IMG_001`, `_004`; `AWD_TREEHUG_IMG_001`, `_005`; `AWD_ACCOMODATION_IMG_002`, `_003`, `_004`, `_008`, `_009`, `_026`, `_028`; `AWD_PUJA_IMG_002`, `_003`, `_005` |
| Food & garden | `AWD_ACCOMODATION_IMG_017`, `_018`; `IMG_2613`, `IMG_4091`, `IMG_5252`, `AWD_GARDEN_IMG_001` |
| People | `OWY_PEOPLE_IMG_001`, `_004`, `_008`; `AWD_TREEPLANTING_IMG_005`, `_006`; `AWD_GUESTS_IMG_001`; `IMG_7442`, `IMG_7659`; `OWY_ANIMALS_IMG_003` |

Skip: blurry/duplicate shots, `Social content/*.png` (text baked in), close-ups where a guest is in a revealing pose.

## Data

```ts
// data/gallery.ts
type GalleryItem = {
  src: StaticImageData;   // static import → blur placeholder + dimensions
  alt: string;
  category: "ella" | "practice" | "kirtan" | "retreat" | "food" | "people";
  caption?: string;
};
```

## Build notes

- Process photos with `scripts/prepare-images.mjs` into `public/images/gallery/` at 1800px long edge; `next/image` makes thumbnails (`sizes="(min-width:1024px) 25vw, 50vw"`).
- Grid images lazy-load; Lightbox preloads only the next/previous image.
- Filters are a client component; the full grid is server-rendered so it works without JavaScript.
- Consent: guests appear in many photos — confirm Christina has permission to publish them.

## Done when

- [ ] 24+ photos at launch, every one with real alt text
- [ ] Lightbox fully usable by keyboard and swipe; focus returns on close
- [ ] Page loads fast on 4G despite many images (only visible images load)
