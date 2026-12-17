# Inner pages — overview and shared build

Companion to `docs/homepage-plan.md`. One plan per page:

| # | Page | URL | Plan | Job of the page |
|---|---|---|---|---|
| 1 | 1 World Yoga, Ella | `/ella-yoga-classes` | `01-ella-yoga-classes.md` | Get a traveller in Ella to a class today |
| 2 | Avadiya Retreats | `/retreats` | `02-retreats.md` | Show exactly what USD 250 buys, then book |
| 3 | Our Story | `/our-story` | `03-our-story.md` | Turn a place into people worth travelling to |
| 4 | Gallery | `/gallery` | `04-gallery.md` | Proof: real people, real place |
| 5 | Contact & Book | `/contact` | `05-contact.md` | Three ways to reach us, fastest first |
| 6 | Privacy, 404 | `/privacy`, not-found | `06-privacy-and-404.md` | Legal basics, no dead ends |
| 7 | Donate | `/donate`, `/donate/[slug]` | `07-donate.md` | Show every campaign and what it still needs, then give in under a minute |

Every page ends with the shared `BookingBand` (with its own WhatsApp message), and the header, footer and floating WhatsApp button are already shared from `app/layout.tsx`.

---

## Shared components to build first

These are reused by several pages; building them once keeps every page consistent.

| Component | Used on | Notes |
|---|---|---|
| `PageHero` | Ella, Retreats, Our Story, Contact | Shorter than the home hero (`70svh`), photo + eyebrow + H1 + one line + optional button. Same transparent header behaviour (`data-hero`). |
| `SectionNav` | Ella, Retreats | Sticky row of anchor links under the header on long pages ("Schedule · Prices · Find us"). Horizontal scroll on mobile. |
| `MapFacade` | Ella, Contact | Static map image + "Open map" button; loads the Google Maps iframe only on tap. Keeps pages fast and sets no Google cookies until the visitor chooses. |
| `Lightbox` | Gallery, Retreats (rooms) | Native `<dialog>`, arrow keys, swipe, Esc to close, focus returns to the thumbnail. No library needed. |
| `PhotoGrid` | Gallery, Retreats, Ella | Masonry-like grid using CSS columns; every image has alt text. |
| `IconList` | Retreats, Ella | "Included / not included" style lists. |
| `Steps` | Ella, Retreats, Contact | Numbered 1-2-3 "how to book" row. |
| `FaqList` | Ella, Retreats | Extract from the home `Faq` component so each page passes its own questions + FAQPage JSON-LD. |

## Shared data files

| File | Holds | Used by |
|---|---|---|
| `data/site.ts` | (exists) contact, addresses, prices | all |
| `data/retreats.ts` | (exists) dates, status, spots | Home, Retreats, Contact form options |
| `data/schedule.ts` | Ella class timetable | Ella |
| `data/teachers.ts` | name, role, bio, photo, styles | Ella, Our Story |
| `data/faq.ts` | split into `homeFaq`, `ellaFaq`, `retreatFaq` | Home, Ella, Retreats |
| `data/gallery.ts` | image, alt, category, orientation | Gallery |

## Image pipeline

The originals are iPhone HEIC files, which browsers can't show. Add `scripts/prepare-images.mjs` that takes a list of `source → output name`, converts with macOS `sips`, then resizes/compresses with `sharp` into `public/images/<page>/`. One command re-creates every web image. Recommended: move the 376 MB originals out of `public/` to `assets/originals/` (git-ignored) first.

## Redirects from the old site

Add to `next.config.ts` (`redirects()`, permanent) so Google results and shared links keep working:

| Old URL | New URL |
|---|---|
| `/1-world-yoga-shala-ella` | `/ella-yoga-classes` |
| `/avadiya-spiritual-retreat` | `/retreats` |
| `/awakening-yoga-retreat` | `/retreats` |
| `/ayurveda-medicines`, `/forest-living-immersion`, `/jungle-reset` | `/retreats` |
| `/about-us` | `/our-story` |
| `/contact-us`, `/m/bookings` | `/contact` |
| `/m/account` | `/` |

## Recommended build order

1. Shared components + image pipeline + redirects.
2. **Retreats** — earns the money; most content already known.
3. **Contact** — every "Book" button lands here; needs the form decision.
4. **Ella Classes** — blocked mainly on the schedule.
5. **Gallery** — photos are ready now (180 available, 24+ needed).
6. **Our Story** — needs Christina's own words.
7. Privacy update, final SEO pass, Lighthouse on every page.

## Decisions needed across pages

- [ ] Inquiry form at launch, or WhatsApp + email only? (affects Contact, Retreats)
- [ ] Old offers — Ayurveda Garden, Wild Living Retreat, Yoga Retreats & Sadhana: priced retreat types, or dropped?
- [ ] Ravana Falls "coming January 2027" section now, or wait?
- [ ] Who updates schedule and dates after launch? (a code file is fine if it's us; a Google Sheet or CMS if it's Christina's team)
- [ ] Hosting: Vercel (recommended for this Next.js build) or other.
