# Page plan — 1 World Yoga, Ella (`/ella-yoga-classes`)

**Visitor:** a traveller already in Ella, on a phone, often on slow data, deciding today.
**Job:** schedule, price and location visible within one or two swipes; a WhatsApp message or a walk-in.
**Success:** taps on "Message to join" and "Get directions".

## SEO

- Title: `Yoga Classes in Ella, Sri Lanka | 1 World Yoga`
- Description: `Daily Hatha, Vinyasa, Yin & Sivananda yoga in an open-air shala on Wellawaya Road, Ella. All levels, mats provided. Drop-in LKR 3,500.`
- JSON-LD: `SportsActivityLocation` (or `ExerciseGym`) with address, opening hours, price range; `FAQPage`.
- Target searches: "yoga Ella", "yoga class Ella Sri Lanka", "sound bath Ella".

## Sections

| # | Section | Content | Source | Photo(s) |
|---|---|---|---|---|
| 1 | **Hero** | Eyebrow "1 World Yoga · Ella". H1 "Daily yoga in Ella". Line: "Hatha, Vinyasa, Yin & Sivananda in an open-air shala among the hills and tea gardens." Buttons: "See today's classes" (→ #schedule), "Message us". A small "Open today · 9:00 am – 8:00 pm" chip. | Old site + site.ts | `OWY_YOGASHALA_IMG_006` (empty shala, mats laid out) or `OWY_GROUPYOGA_IMG_012` (full class) |
| 2 | **Quick facts bar** | 4 items: LKR 3,500 drop-in · All levels · Mats & props provided · Classes run in the rain | FAQ answers | — |
| 3 | **Sticky section nav** | Schedule · Prices · How to join · Teachers · The shala · Find us · FAQ | — | — |
| 4 | **Class schedule** `#schedule` | Day tabs (Mon–Sun) on mobile, full week table on desktop. Each row: time, class, style, level, length. "Today" tab opens by default (computed in Sri Lanka time on the client). | **Needed: schedule** | — |
| 5 | **Class styles** | 4 cards, one line each: Hatha, Vinyasa, Yin, Sivananda. Plus Sound journeys as a 5th card. | Old site "What we offer" | `OWY_YOGA_IMG_019`–`022` (teacher assisting), `OWY_SOUNDHEALING_IMG_005` |
| 6 | **Prices** | Price cards: Drop-in LKR 3,500 (confirmed). Class packs / private session / sound journey prices if offered. Payment methods (cash/card). | **Needed: packs, private, payment** | — |
| 7 | **How to join** | 3 steps: 1. Pick a class time · 2. Message us on WhatsApp (or just walk in, if allowed) · 3. Arrive 10 minutes early. | **Needed: walk-in policy** | — |
| 8 | **Teachers** | Card per teacher: photo, name, one-paragraph bio, styles taught. Christina first. | `data/teachers.ts` · **Needed: names, bios** | Teacher photos from `04_OWY_Yoga_` / `03_OWY_PEOPLE` once identified |
| 9 | **The shala** | 4–6 photo grid (opens Lightbox) + "What to bring" list: comfortable clothes, water bottle; mats & props provided; rain-proof shala. Showers/lockers if any. | FAQ + **Needed: facilities** | `OWY_YOGASHALA_IMG_001`, `_002`, `_007`, `_008`, `_009`, `_010` (flower mandala) |
| 10 | **Evenings at the shala** (optional) | Kirtan and sound journey nights, if they run on a schedule. | **Needed: confirm** | `OWY_KIRITAN_IMG_004`, `_005`, `OWY_SOUNDHEALING_IMG_003` |
| 11 | **Find us** `#find-us` | MapFacade, address "Wellawaya Road, Ella" + plus code V2FX+P3, walking directions from Ella town / landmark, opening hours, "Get directions" button. | site.ts · **Needed: walking directions** | Map static image |
| 12 | **Class FAQ** | Beginners & advanced? Mats? Clothes? Rain? + Booking needed? Kids welcome? Arrive early? | Existing FAQ + **Needed: 3 answers** | — |
| 13 | **Retreat cross-sell** | "Want to go deeper? 4 days off-grid at Avadiya" — image card → `/retreats`, shows next date from `data/retreats.ts`. | retreats.ts | `AWD_RIVERBATH_IMG_001` |
| 14 | **Booking band** | WhatsApp message: "Hi, I'd like to join a class on [day] at [time]." | — | — |

## Data

```ts
// data/schedule.ts
type ClassSlot = {
  days: ("Mon"|"Tue"|"Wed"|"Thu"|"Fri"|"Sat"|"Sun")[]; // or "daily"
  time: "07:30"; durationMin: 90;
  name: "Morning Hatha"; style: "Hatha"|"Vinyasa"|"Yin"|"Sivananda"|"Sound journey";
  level: "All levels"|"Beginner"|"Intermediate";
};
```
Each schedule row gets its own WhatsApp link: "Hi, I'd like to join Morning Hatha on Tuesday at 7:30."

## Build notes

- Schedule "Today" selection is a small client component; the full table is server-rendered so it works without JavaScript.
- If Christina's team will change times often, swap `data/schedule.ts` for a published Google Sheet (CSV) fetched with `"use cache"` + `cacheLife("hours")`; the page design doesn't change.
- Keep the page light: hero `preload`, everything else lazy; MapFacade instead of a live iframe.

## Content needed from Christina

- [ ] Weekly schedule (days, times, class names, levels, length)
- [ ] Class packs / private session / sound journey prices; payment methods
- [ ] Walk-in allowed, or WhatsApp first?
- [ ] Teacher names, bios, which photos show them
- [ ] Facilities: showers, lockers, water, parking
- [ ] Walking directions from Ella town
- [ ] Do kirtan / sound nights run on fixed days?

## Done when

- [ ] Schedule, price and "Message to join" visible within 2 swipes on a 375px phone
- [ ] Every class row has a working pre-filled WhatsApp link
- [ ] Map loads only on tap; page usable under 3 s on 4G
