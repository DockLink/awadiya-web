# CMS plan: Supabase-powered admin for the Avadiya website

Goal: let the Avadiya team change every page's content (text, photos, classes, retreat dates, prices, campaigns, FAQs, reviews) from a private `/admin` area, with changes live on the site in seconds and **no code edit or redeploy**.

---

## 1. Where the content lives today

| Today | Problem for a CMS |
|---|---|
| `data/*.ts` files (site, ella, schedule, retreats, retreat, campaigns, gallery, story, teachers, reviews, faq) | Only a developer can edit; every change needs a redeploy |
| Hardcoded text inside components (`components/home/*`, `components/*/Sections.tsx`, `app/*/page.tsx`): hero titles, section headings, "who it's for", "a day at the retreat", rituals, trust strip, steps… | Not even in a data file |
| Images imported as files from `public/images/...` (`StaticImageData`) | Can't upload a new photo without a deploy |
| `open-next.config.ts` uses `staticAssetsIncrementalCache` | Pages are frozen at build time: **content changes only appear after a deploy**. Must change for a CMS (see 2.4) |
| Bookings and inquiries go out by email (Resend) only | No record in one place, no status tracking |

---

## 2. Architecture

### 2.1 Pieces

| Piece | Choice |
|---|---|
| Database | Supabase Postgres |
| Login | Supabase Auth (email + password, or magic link). Only people in an `admins` table can edit |
| Images | Supabase Storage bucket `media` (public read). A `media` table keeps alt text, size and focal point |
| Admin UI | Inside this same Next.js app at `/admin`, so saving can refresh the public pages instantly |
| Packages | `@supabase/supabase-js`, `@supabase/ssr` |
| Env vars | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public), `SUPABASE_SERVICE_ROLE_KEY` (seed script only, never in the browser). Put in `.dev.vars` locally and as Cloudflare secrets in production |

### 2.2 How a change goes live

```
Admin edits a class in /admin/ella
  → server action writes to Supabase (as the logged-in admin; RLS checks it)
  → server action calls revalidateTag("ella")  (or updateTag)
  → next visitor to /ella-yoga-classes gets the new content
```

Public pages read through one small layer, `lib/cms/*.ts`, e.g. `getClassStyles()`, each wrapped in `"use cache"` + `cacheTag("ella")` + `cacheLife("days")`. Pages stay fast (cached) but refresh the moment something is saved.

> This project runs Next.js 16 with `cacheComponents: true`. Read `node_modules/next/dist/docs/` on `use cache`, `cacheTag`, `revalidateTag` / `updateTag` before writing this layer (AGENTS.md rule).

### 2.3 Security (Row Level Security)

On every content table:

- `select`: anyone, but only rows where `published = true` (admins see all).
- `insert / update / delete`: only when `auth.uid()` is in `admins`.
- Inbox tables (`bookings`, `inquiries`, `donations`): **no public read**. Inserts happen only from server actions.

### 2.4 Cloudflare caching change (required)

Swap `staticAssetsIncrementalCache` in `open-next.config.ts` for the R2 incremental cache plus a tag cache (D1 or Durable Object) and a revalidation queue, as described at https://opennext.js.org/cloudflare/caching. Without this, `revalidateTag` does nothing and the CMS will look "broken" until the next deploy.

### 2.5 Images

- Upload in the admin → resize/compress in the browser (max ~2400 px, JPEG/WebP) → store in Supabase Storage → row in `media`.
- iPhone HEIC photos can't be shown by most browsers: the uploader converts them, or asks for JPG.
- `next.config.ts` → `images.remotePatterns` for the Supabase Storage host. The Cloudflare `IMAGES` binding already in `wrangler.jsonc` handles resizing.
- Every image field in the CMS = `media_id` + `alt` + optional `position` (focal point, the existing `imagePosition` / `position` props).

### 2.6 Safety net

- Keep today's `data/*.ts` content as the **seed** (one script copies it into Supabase) and as a **fallback** if Supabase can't be reached, so the site never shows empty.
- `updated_at` / `updated_by` on every table. Optional later: a `revisions` table to undo changes.

---

## 3. Shared tables (used by many pages)

| Table | Fields | Replaces |
|---|---|---|
| `site_settings` (one row) | name, tagline, description, phone display, WhatsApp number, email, reply time, social links (Instagram, Facebook, YouTube, TripAdvisor), Google review links per listing, Ella drop-in price, retreat "from" price, donation bank details, newsletter URL | `data/site.ts`, `googleReviewsUrl` |
| `locations` | key (`ella` / `retreat`), name, short name, area, street, locality, opening hours, Google Maps directions URL, map search query, map photo | `site.locations` |
| `navigation` | label, href, sort, visible | `site.nav` (header + footer) |
| `page_sections` | page, section_key, eyebrow, title, intro, body (rich text), image, image alt, image position, button label + link, visible, sort | every hardcoded heading, intro and hero |
| `page_seo` | page, meta title, meta description, share (OG) image + alt | `export const metadata` in each page |
| `booking_bands` | page, title, WhatsApp pre-filled message | the `<BookingBand title message>` at the bottom of each page |
| `list_items` | page, list_key, title, text, time label, image, alt, sort, visible | small hardcoded lists: trust strip, quick facts, "who it's for", day rhythm, rituals, steps, promises, values… |
| `faqs` | page (`home`, `ella`, `retreat`, `contact`, `donate`), question, answer, sort, published | `data/faq.ts` |
| `reviews` | listing (`ella` / `retreat`), name, quote, rating, country, when, source (Google / TripAdvisor), link, featured on home, sort, published | `data/reviews.ts` |
| `people` | name, role, bio, photo, photo alt, styles taught, show on Ella page, show on Our Story, sort | `data/teachers.ts` + `people` in `data/story.ts` (merged, one place to edit) |
| `media` | storage path, alt, width, height, focal point, tags | `public/images/**` imports |

`list_items` is one generic table for all the small "title + text (+ image)" lists, so each new little list doesn't need its own table and admin screen.

---

## 4. Page by page: what can be changed

Legend: **[list]** = add / edit / delete / reorder / hide. **[auto]** = calculated, not typed.

### Page 1 — Home `/`

| Section | What you can change |
|---|---|
| SEO | Meta title, description, share image |
| Hero | Small label (tagline), headline line 1 + italic line 2, intro line, both button labels and links, background photo + focal point |
| "Next retreat" card | **[auto]** from the next retreat date |
| Trust strip | **[list]** title + text (e.g. "Open-air shala / Among Ella's hills…"; add "4.9 ★ Google" later) |
| Two destinations | Section heading/intro; each card: name, text, photo, button label and link |
| A day at Avadiya | Heading/intro; **[list]** moments: time label, title, text, photo |
| Interlude (big photo) | Photo, quote/caption |
| Upcoming retreats | Heading/intro; dates **[auto]** from the Retreats table |
| Meet your host | Heading, text, photo, button |
| Life at Avadiya mosaic | Heading/intro; **[list]** photos with captions |
| Guest voices | Heading; which reviews are featured (from `reviews`) |
| FAQ | **[list]** home questions |
| Booking band | Title, WhatsApp message |

### Page 2 — Ella Yoga Classes `/ella-yoga-classes`  (your example)

New tables:

| Table | Fields | What it does |
|---|---|---|
| `class_styles` | name, short description, photo, alt, bookable (yes/no), published, sort | The class/service types: Hatha, Vinyasa, Yin, Sivananda, Sound journey. **Rename, re-describe, add a new style (e.g. "Kids yoga", "Pranayama"), hide or delete** |
| `class_sessions` | style, display name (e.g. "Morning Hatha"), days of week (Mon–Sun, multi-select), start time, duration (min), level (All / Beginner / Intermediate / Advanced), teacher, price override, active, valid from / until | The **weekly timetable**. Feeds the "Find your class" schedule tabs that already exist (`ScheduleTabs`, `data/schedule.ts`) and lets the booking form offer real times |
| `class_events` | title, date, start + end time, style, teacher, details, photo, price, spots, status (open / few / full / cancelled), published | **One-off dated classes**: workshops, full-moon sound journeys, special sessions. This is "add a new class on a date" |
| `class_closures` | date, reason | Days the shala is closed (holidays). Booking form skips them |
| `price_items` | name, price (LKR), unit, description, featured, sort | Drop-in, class packs, private sessions… (`ellaPrices`) |

What you can change on the page:

| Section | What you can change |
|---|---|
| SEO | Meta title, description, share image |
| Hero | Label, title, intro, photo, button labels; hours card reads from `locations` |
| Reviews strip | Heading; reviews come from `reviews` (listing = ella) |
| Quick facts | **[list]** (All levels, Mats & props provided, Rain or shine…) |
| Book a class | Heading/intro; how many days ahead guests can book (`classBookingDaysAhead`); "Guided by …" text; max guests per booking; cards come **[auto]** from class styles + sessions + events |
| Class schedule | **[list]** `class_sessions` + `class_events`; heading/intro |
| Class styles | **[list]** `class_styles` |
| Prices | **[list]** `price_items`; payment methods **[list]** (Cash, Card…) |
| How to join | Walk-ins welcome (yes / no / not confirmed); **[list]** the 3 steps |
| Teachers | **[list]** from `people` where "show on Ella" |
| The shala | Heading/intro, photos **[list]**, what to bring **[list]**, facilities **[list]** |
| Find us | Address, walking directions from Ella town, map query, map photo |
| FAQ | **[list]** Ella questions |
| Retreat cross-sell | Title, text, photo, button |
| Booking band | Title, WhatsApp message |

### Page 3 — Retreats `/retreats`

New tables:

| Table | Fields | What it does |
|---|---|---|
| `retreat_programs` | name (e.g. Awakening Retreat), length in days, nights, max group size, default price (USD), price note, summary, guide, photos, published | The retreat **types**. Today there is one; this allows "Jungle Reset", "Ayurveda Garden" etc. later |
| `retreat_dates` | program, start, end, location, price (USD), price note, status (open / few / full), spots left, offer (e.g. "Bring a friend: 20% off"), guide, summary, max guests, published | **Add / edit / remove dates**. Past dates hide automatically (already does today) |
| `retreat_itinerary` | program, day label, title, text, sort | Day-by-day plan |

What you can change on the page:

| Section | What you can change |
|---|---|
| SEO / Hero | Meta, label, title (with italic part), intro, photo, buttons; "Next retreat" card **[auto]** |
| Who it's for | Heading, photo, **[list]** points |
| Dates & prices | Heading/intro; **[list]** `retreat_dates` |
| What's included | **[list]** included, **[list]** not included |
| A day at the retreat | Heading/intro; **[list]** time, title, text, photo (First light → Night) |
| Day by day | **[list]** `retreat_itinerary` (hidden while empty) |
| Where you stay | Heading/intro, photos **[list]**, room facts **[list]** |
| Food | Heading, text, photos, dietary note |
| Rituals & community | Heading/intro; **[list]** cards |
| Getting there | Meeting point, journeys **[list]** (from, time, how), what to bring **[list]**, map |
| How to book | **[list]** steps; booking terms: deposit, payment, cancellation |
| Ravana Falls teaser | On/off, opening date, text, photo |
| FAQ / reviews / booking band | As on other pages |

### Page 4 — Our Story `/our-story`

| Section | What you can change |
|---|---|
| SEO / Hero | Meta, label, title, intro, photo |
| Story | Opening quote (Christina's words), paragraphs (rich text), photos |
| Timeline | **[list]** milestones: year (optional), title, text |
| Vision & mission | Vision sentence; **[list]** mission points |
| Values | **[list]** name + text |
| The people | **[list]** from `people` where "show on Our Story" (photo optional, monogram otherwise) |
| Community & land | Heading, text, photos |
| Destinations | Shared with Home |
| Booking band | Title, message |

### Page 5 — Gallery `/gallery`

New tables:

| Table | Fields |
|---|---|
| `gallery_categories` | key, label, sort (Ella shala, Retreat, Practice, Kirtan & sound, Food & garden, People) **[list]** |
| `gallery_photos` | image, alt (required), category, caption, sort, published, featured |
| `gallery_videos` | YouTube link/id, title, sort, published |

| Section | What you can change |
|---|---|
| SEO | Meta, share image |
| Intro | Label, title, intro text |
| Photos | **Bulk upload**, set category and alt, drag to reorder, hide/delete |
| Videos | **[list]** (section hides while empty) |
| Instagram block | Title, text (handle comes from site settings) |
| Booking band | Title, message |

### Page 6 — Donate `/donate`

New tables:

| Table | Fields |
|---|---|
| `campaign_categories` | key, label (Relief, Trees, Dana, Community) |
| `campaigns` | slug, title, category, summary, photo + alt + position, goal (LKR), status (active / upcoming / completed), start date, end date, location, outcome text (when completed), published, sort |
| `campaign_impacts` | campaign, amount (LKR), label ("one native sapling and a year of care") **[list]** |
| `donations` | campaign, amount, donor name (optional), method (bank / cash / card), reference, date, confirmed, note. **Private** |

`raised` and `donors` become **[auto]**: the sum and count of confirmed `donations`, instead of being typed by hand. Totals in the hero card are **[auto]** too.

| Section | What you can change |
|---|---|
| SEO / Hero | Meta, label, title, intro, photo |
| Campaigns | **[list]** campaigns + impact lines; move between active → completed |
| Record a gift | Add a confirmed donation; the progress bar updates |
| Our promises | **[list]** 3 promises |
| Bank details | Account name, bank, branch, number (hidden while empty) |
| Volunteer block | Title, text, photo |
| FAQ / booking band | As other pages |

### Page 7 — Contact `/contact`

| Section | What you can change |
|---|---|
| SEO / Hero | Meta, label, title, intro, photo |
| Three ways to reach us | WhatsApp, email, form card texts; phone/email from site settings |
| Inquiry form | Heading/intro; "Interested in" options: retreat dates **[auto]** + extra options **[list]** (Ella class, Ravana Falls, Something else) |
| Locations | From `locations` (name, address, hours, map) |
| FAQ | **[list]** contact questions |

### Inbox (new, in the CMS)

| Table | Fields |
|---|---|
| `bookings` | reference (AV-XXXXX), item (class / retreat date), dates, guests, name, email, WhatsApp, country, message, status (new / contacted / confirmed / cancelled), admin notes, created at |
| `inquiries` | name, email, phone, interested in, message, status, notes, created at |

The existing server actions (`app/book/actions.ts`, `app/contact/actions.ts`) keep sending the email **and** save a row. In the admin: list, filter by status, open, add notes. Optional: confirming a retreat booking lowers `spots_left`.

### Global and small pages

| Area | What you can change |
|---|---|
| Header / footer | Nav labels and order, footer location blocks, social links, newsletter form on/off |
| WhatsApp button | Default message |
| Privacy `/privacy` | Whole page as rich text (headings + paragraphs) |
| Book `/book` | Heading and intro line |
| 404 | Title, text |

---

## 5. Admin (CMS) screens

```
/admin/login
/admin                      Dashboard: new bookings & inquiries, next retreat, active campaigns, quick links
/admin/home
/admin/ella                 tabs: Classes · Timetable · Special classes · Closures · Prices · Page text
/admin/retreats             tabs: Dates · Programs & itinerary · Page text
/admin/story
/admin/gallery
/admin/donate               tabs: Campaigns · Donations · Page text
/admin/contact
/admin/inbox                Bookings · Inquiries
/admin/shared               Site settings · Locations · Navigation · People · Reviews · FAQs
/admin/media                Media library
/admin/users                Invite / remove admins
```

Reusable admin building blocks (build once, use everywhere):

- **ListEditor**: table/cards with Add, Edit, Delete (with confirm), drag-to-reorder, Published toggle.
- **SectionForm**: eyebrow, title, intro, body, image, button, visible, rendered from `page_sections`.
- **ImagePicker**: upload or pick from media library; alt text required; focal-point click.
- **RichText**: simple (bold, italic, links, lists), stored as Markdown.
- **"View on site"** link after save, and a toast "Live on the site".
- Form validation with clear messages (e.g. end date must be after start date; alt text required).

Mobile-friendly, because the team will often update from a phone in Ella.

---

## 6. Build phases

| Phase | Work | Result |
|---|---|---|
| **0. Foundation** | Create Supabase project; add packages and env vars; switch OpenNext to R2 + tag cache (2.4); Supabase Auth + `admins` table + `/admin/login` + protected `/admin` layout; Storage bucket + `media` table + ImagePicker; `lib/cms` read layer with cache tags; `revalidateTag` helper | Can log in; an empty admin shell |
| **1. Shared content** | Tables from section 3 + RLS; seed script that copies `data/*.ts` into Supabase and uploads existing images; ListEditor, SectionForm; switch Header, Footer, BookingBand, FAQs, reviews, people to Supabase | Contact details, FAQs, reviews, team editable everywhere |
| **2. Ella Classes** | `class_styles`, `class_sessions`, `class_events`, `class_closures`, `price_items`; Ella admin; page + booking cards + `lib/booking-catalog.ts` read from Supabase; schedule tabs use real times | Your example works: rename a class, change details, add timetable slots and dated classes |
| **3. Retreats** | `retreat_programs`, `retreat_dates`, `retreat_itinerary` + retreat lists; update Retreats page, Home "upcoming", Contact form options, booking | Add retreat dates without a developer |
| **4. Inbox** | `bookings`, `inquiries`; save from existing server actions; inbox screens | All requests in one place |
| **5. Donate** | campaigns, impacts, donations; auto totals | Campaigns and progress bars updated by recording gifts |
| **6. Gallery** | categories, photos (bulk upload), videos | Upload new photos in minutes |
| **7. Home + Our Story** | Move all remaining hardcoded text and image sections to `page_sections` / `list_items` | Every page editable |
| **8. Polish** | Privacy/404/Book text, SEO fields, revisions/undo (optional), admin user invites, Lighthouse + accessibility pass, remove now-unused `data/*.ts` (keep as fallback seed) | Done |

Each page phase follows the same steps:
1. Migration (tables + RLS) → 2. seed from current data → 3. `lib/cms` getters with `cacheTag` → 4. switch page components from `data/*` to the getters (same props, so the design doesn't change) → 5. admin screen → 6. save calls `revalidateTag` → 7. test: edit in admin, check the live page, check empty states still hide correctly.

---

## 7. Example schema (Ella)

```sql
create table class_styles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- 'hatha'; used in booking ids
  name text not null,                     -- 'Hatha'
  description text not null,
  image_id uuid references media(id),
  image_alt text,
  bookable boolean not null default true,
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table class_sessions (
  id uuid primary key default gen_random_uuid(),
  style_id uuid not null references class_styles(id) on delete cascade,
  name text not null,                     -- 'Morning Hatha'
  days text[] not null,                   -- {'Mon','Tue',...}
  start_time time not null,               -- Sri Lanka time
  duration_min int not null default 90,
  level text not null default 'All levels'
    check (level in ('All levels','Beginner','Intermediate','Advanced')),
  teacher_id uuid references people(id),
  price_lkr int,                          -- null = standard drop-in price
  valid_from date, valid_until date,
  active boolean not null default true,
  sort int not null default 0
);

create table class_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  start_time time not null,
  end_time time,
  style_id uuid references class_styles(id),
  teacher_id uuid references people(id),
  details text,
  image_id uuid references media(id),
  price_lkr int,
  spots int,
  status text not null default 'open' check (status in ('open','few','full','cancelled')),
  published boolean not null default true
);

-- RLS pattern (repeat per table)
alter table class_styles enable row level security;
create policy "public read" on class_styles for select using (published or is_admin());
create policy "admin write" on class_styles for all using (is_admin()) with check (is_admin());

create function is_admin() returns boolean language sql stable security definer as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;
```

---

## 8. Decisions to make before building

- [ ] Who will use the CMS (how many admins), and should some people only edit the Inbox?
- [ ] Ella: will there be a fixed weekly timetable, dated special classes, or both? (The plan supports both.)
- [ ] Retreats: stay with one program (Awakening), or add other retreat types now?
- [ ] Donations: record gifts by hand in the CMS for now, with online payments (Stripe / PayHere) later?
- [ ] Should confirming a booking in the Inbox lower "spots left" automatically?
- [ ] Undo/history for edits: needed at launch, or later?
- [ ] Supabase free tier (fine to start; pauses after 7 days of no activity) or Pro (USD 25/month, no pausing, daily backups)? Pro recommended once live.
