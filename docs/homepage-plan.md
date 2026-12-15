# Avadiya homepage — build plan

Based on the sitemap and content plan (14 Dec 2026) and the live content on avadiya.com.
Stack already in this repo: Next.js 16.5 (App Router), React 19, Tailwind CSS 4, TypeScript.

---

## 1. Goal of the page

Answer three questions in order: **what is this → can I trust it → how do I book.**
Every path ends in WhatsApp (`https://wa.me/94777123511`) or the inquiry form on `/contact`. No login, no checkout.

---

## 2. File structure

```
app/
  layout.tsx              ← fonts, metadata defaults, <Header/>, <Footer/>, <WhatsAppFab/>
  page.tsx                ← Home: composes the 9 sections below
  globals.css             ← design tokens (colours, fonts, spacing)
components/
  layout/Header.tsx       ← logo, nav, "Book" button, mobile menu, shrink on scroll
  layout/Footer.tsx
  layout/WhatsAppFab.tsx  ← floating button, pre-filled message per page
  home/Hero.tsx
  home/TrustStrip.tsx
  home/Destinations.tsx
  home/RetreatDay.tsx
  home/UpcomingRetreats.tsx
  home/GuestVoices.tsx    ← renders nothing if reviews list is empty
  home/MeetHost.tsx
  home/Faq.tsx            ← native <details>, + FAQPage JSON-LD
  home/BookingBand.tsx    ← reused on every page
  ui/Button.tsx, ui/Section.tsx, ui/Container.tsx
data/
  site.ts                 ← brand name, phone, WhatsApp, email, addresses, socials (ONE source of truth)
  retreats.ts             ← retreat dates: start, end, location, priceUsd, spotsLeft, status
  reviews.ts              ← real quoted reviews only
  faq.ts                  ← home FAQ questions/answers
lib/
  whatsapp.ts             ← waLink(message) helper
  jsonld.ts               ← LocalBusiness / Event / FAQPage builders
public/images/home/       ← your images (see section 6)
```

"Spots left" or a new date = one-line edit in `data/retreats.ts`.

---

## 3. Design direction

Calm, earthy, photo-led. Lots of whitespace, few elements per screen.

| Token | Value (proposal) | Use |
|---|---|---|
| `--forest` | `#2F3E2C` | headings, footer background |
| `--moss` | `#6B7A4B` | accents, links |
| `--clay` | `#B5653A` | primary buttons ("Book", "Reserve") |
| `--sand` | `#F4EEE4` | page background |
| `--stone` | `#E6DED1` | cards, alternating sections |
| `--ink` | `#1F1F1B` | body text |
| WhatsApp | `#25D366` | WhatsApp buttons only |

- Headings: **Cormorant Garamond** (serif, calm). Body: **Inter** or **DM Sans**. Load with `next/font/google`.
- Radius 16px on cards, soft shadows only on hover.
- Motion: gentle fade-up on scroll (CSS + IntersectionObserver), respects `prefers-reduced-motion`.
- Mobile first: design at 375px, then 768px and 1280px.
- Contrast: all text ≥ 4.5:1 (check clay button text: use white on `#B5653A` → OK at large/bold size; darken to `#9C5330` if needed).

---

## 4. Shared elements (built once, in layout)

### Header
- Left: logo (Avadiya wordmark). Nav: Ella Classes · Retreats · Our Story · Gallery · Contact. Right: **Book** → `/contact`.
- Mobile: logo · Book · menu icon (full-screen menu, keyboard-usable, `aria-expanded`).
- Transparent over hero, becomes solid sand background and shrinks after 80px scroll. Sticky.

### Floating WhatsApp button
- Bottom-right, 56px, all pages. Home message: *"Hi, I found you on the Avadiya website and would like to know more about…"*
- `aria-label="Chat with us on WhatsApp"`.

### Footer (dark forest background)
- One-line description: *"Avadiya, meaning 'awakening': daily yoga in Ella and nature retreats in Sri Lanka's deep south."*
- Locations: **1 World Yoga Ella**, Wellawaya Road, Ella (plus code V2FX+P3) · **Avadiya Retreat**, Maligawila/Okkampitiya — each with "Get directions".
- WhatsApp +94 77 712 3511 · email (domain address once set up).
- Instagram (`avadiya_srilanka`), Facebook, YouTube, Google reviews, TripAdvisor (links needed).
- Newsletter: one email field + "Sign up".
- Privacy policy link · © 2026 Avadiya.

---

## 5. Homepage sections (top to bottom)

### 1 · Hero
- Full-bleed image (or silent looping video, ≤ 3 MB, with poster image), dark gradient at bottom for legibility. Height: `100svh` mobile, `90vh` desktop.
- Eyebrow: `ONE VISION • TWO DESTINATIONS`
- H1: **Yoga in the hills of Ella. Stillness in the wild south.**
- Supporting line: *Daily classes in Ella and small-group retreats at Avadiya, Sri Lanka.*
- Buttons: **Join a class in Ella** → `/ella-yoga-classes` · **Book a retreat at Avadiya** → `/retreats` (outline style).
- Image uses `next/image` with `priority` and `sizes="100vw"`.

### 2 · Trust strip
- Single row on desktop, 2×2 on mobile, stone background:
  `★ 4.9 Google (xxx reviews)` · `TripAdvisor 5.0` · one short guest quote · `Hatha · Vinyasa · Yin · Sivananda`
- **Needs real numbers.** If none at launch: show "Open-air shala in Ella · Small groups · All levels welcome · Vegetarian retreats" instead of ratings.

### 3 · Two destinations
- H2: **Meet our two destinations**
- Two cards side by side (stacked on mobile), each: photo (4:5), name, location tag, 2 lines, price, "Explore →".
  - **1 World Yoga · Ella** — *Daily yoga classes, sound journeys and wellness in an open-air shala among Ella's hills and tea gardens. For beginners and experienced practitioners.* From **LKR 3,500** per class. → `/ella-yoga-classes`
  - **Avadiya · Maligawila** — *Off-grid retreats in a jungle sanctuary: yoga, meditation, barefoot walks and Ayurvedic gardens, where nature sets the pace.* From **USD 250**, all inclusive. → `/retreats`

### 4 · A retreat day
- H2: **A day at Avadiya** · intro: *Reset your natural rhythms.*
- Four moments; horizontal scroll-snap on mobile, 4 columns on desktop. Each: photo (3:4), time label, title, one sensory line.
  1. **First light** — Meditation and pranayama as the forest wakes up.
  2. **Morning** — Extended yoga practice in the open air, then a vegetarian breakfast.
  3. **Afternoon** — River time, guided jungle walks, medicinal plants in the Ayurvedic garden.
  4. **Evening** — Restorative practice, herbal drinks, and quiet. No phones, only stars.
- Link: "See the full retreat →" `/retreats`.

### 5 · Upcoming retreats
- H2: **Upcoming retreats**
- Next 3 entries from `data/retreats.ts` (past dates filtered out automatically at build/request time).
- Card/row: dates, name, location, **USD 250 · all inclusive**, status pill (Open / Few spots / Full), "X spots left", button **Reserve on WhatsApp** with message *"Hi, I'd like to reserve the Awakening Retreat on 17–20 Dec."*
- Small note: *Bring a friend: 20% off.* (from current site — confirm still valid)
- Event JSON-LD per date.
- If no upcoming dates: "New dates coming soon — message us to hear first."

### 6 · Guest voices (conditional)
- 3 real reviews: quote, name, country, source icon (Google/TripAdvisor). Rendered only if `reviews.ts` has entries — never an empty heading.

### 7 · Meet the host
- Portrait (1:1 or 4:5) left, text right.
- H2: **Meet Christina** — lead yoga teacher and facilitator at 1 World Yoga and Avadiya.
- 2–3 sentences (to be supplied), link "Our story →" `/our-story`.

### 8 · Before you book (FAQ)
- H2: **Before you book**. Accordion with `<details>/<summary>`, FAQPage JSON-LD.
  1. *Do I need yoga experience?* — No. Classes and retreats suit all levels; teachers offer variations of every posture. (from current site)
  2. *What is included in the USD 250 retreat price?* — Accommodation, all vegetarian meals and herbal drinks, daily yoga, pranayama and meditation, yoga philosophy, guided jungle walks, Ayurvedic garden visit, and transport from Maligawila temple. (from current site — confirm nights and exclusions)
  3. *How do I get to Avadiya from Ella or Colombo?* — **Needs answer.**
  4. *How do I reserve and pay, and what if I need to cancel?* — **Needs answer** (deposit, payment method, cancellation).
  5. *Can I just drop in to a class in Ella?* — **Needs answer** (walk-in allowed? arrive 10 min early?). Mats and props provided; classes run in rain.

### 9 · Closing booking band
- Forest background, full width.
- Line: **Ready to slow down? We usually reply within 24 hours.**
- Buttons: **Message us on WhatsApp** (green) · "Send an inquiry" → `/contact`.

---

## 6. Images I need from you

Put originals in `public/images/home/` with these names (I will compress/resize via `next/image`).
Minimum sizes are the long edge; landscape = wider than tall.

| File name | Section | Shot | Orientation / min size |
|---|---|---|---|
| `hero.jpg` (+ optional `hero.mp4`) | Hero | Wide, calm: shala or jungle at soft light, space for text at the bottom/left | Landscape, 2400px |
| `hero-mobile.jpg` (optional) | Hero | Same scene cropped vertical | Portrait, 1400px |
| `ella-studio.jpg` | Destinations | Class in the Ella open-air shala | Portrait 4:5, 1200px |
| `avadiya-retreat.jpg` | Destinations | Retreat grounds / jungle at Maligawila | Portrait 4:5, 1200px |
| `day-first-light.jpg` | Retreat day | Sunrise meditation | Portrait 3:4, 1000px |
| `day-morning.jpg` | Retreat day | Group yoga practice | Portrait 3:4, 1000px |
| `day-afternoon.jpg` | Retreat day | River / jungle walk / garden / food | Portrait 3:4, 1000px |
| `day-evening.jpg` | Retreat day | Dusk, candles, restorative pose | Portrait 3:4, 1000px |
| `christina.jpg` | Meet host | Portrait in the space | Portrait, 1000px |
| `og-home.jpg` | Share image | Best overall shot | Landscape 1200×630 |
| `logo.svg` (or PNG) | Header/footer | Logo, ideally light and dark versions | Vector |

Also tell me one short alt-text line per image if anything in it isn't obvious (people, place names).

---

## 7. SEO & technical

- `metadata` in `app/page.tsx`: title *"Avadiya | Yoga in Ella & Nature Retreats in Sri Lanka"*, description ~155 chars, Open Graph image, `alternates.canonical`.
- `<html lang="en">`, `openGraph.locale: "en_LK"`.
- JSON-LD: two `LocalBusiness` (Ella studio, retreat centre), `Event` per retreat date, `FAQPage`.
- `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx`.
- Performance target: LCP < 2.5s on 4G. Only the hero image is `priority`; all others lazy. Fonts via `next/font` (no layout shift). No Instagram embed, no heavy libraries — no animation library needed.
- Accessibility: one `<h1>`, skip link, visible focus rings, alt text everywhere, menu and FAQ keyboard-usable.
- No tracking cookies at launch → no cookie banner (revisit if analytics added).

---

## 8. Build order

1. Tokens, fonts, `data/site.ts`, `lib/whatsapp.ts`.
2. Header, Footer, WhatsApp FAB, BookingBand (shared; also used by the other 5 pages later).
3. Hero → Destinations → Retreat day → Upcoming retreats → FAQ → Meet host → Trust strip → Guest voices.
4. Metadata, JSON-LD, sitemap/robots, 404.
5. Drop in your images; check at 375 / 768 / 1280px; Lighthouse pass (target 90+ on mobile).
6. Placeholder pages for `/ella-yoga-classes`, `/retreats`, `/our-story`, `/gallery`, `/contact`, `/privacy` so no link 404s.

---

## 9. Content gaps / conflicts found on avadiya.com

- **Who the host is:** About page lists *Chaminda* as founder of Avadiya and co-founder of 1 World Yoga; *Christina* as lead teacher. The brief puts Christina front and centre.
- **Retreat length:** site says "3 Days 3 Night" in one place and "Dec 17–20" (4 days) in another. Brief says 4 days.
- **Location:** retreat is "Maligawila" on most pages, "Okkampitiya" on the Awakening Retreat page.
- **No reviews or ratings** anywhere on the current site; Google/TripAdvisor links not found.
- **Ella price LKR 3,500** comes only from the brief, not the site.
- **Old offers** (Yoga Retreats & Sadhana, Ayurvedic Medicine, Wild Living Retreat, Forest Living Immersion, Jungle Reset) have no details or prices.
- **Only known retreat date is 17–20 Dec 2026** — three days from now.
- Email on site is the "hostel" Gmail; domain email not yet set up.
