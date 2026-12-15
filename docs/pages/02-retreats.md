# Page plan — Avadiya Retreats (`/retreats`)

**Visitor:** planning weeks ahead, often abroad, comparing retreats, reading carefully on phone or laptop.
**Job:** answer "what exactly do I get for USD 250, when, and how do I get there?" — then one tap to reserve.
**Success:** "Reserve on WhatsApp" taps and inquiry form submissions with a retreat date.
This is the longest and most important page.

## SEO

- Title: `4-Day Off-Grid Yoga Retreat in Sri Lanka | Avadiya, Maligawila`
- Description: `Unplugged 4-day jungle retreat: daily yoga, pranayama, meditation, river time, jungle walks and Ayurvedic gardens. USD 250 all inclusive. Small groups.`
- JSON-LD: `Event` per date (already built in `lib/jsonld.ts`), `LodgingBusiness`, `FAQPage`.
- Target searches: "yoga retreat Sri Lanka", "digital detox retreat Sri Lanka", "jungle retreat Sri Lanka".

## Sections

| # | Section | Content | Source | Photo(s) |
|---|---|---|---|---|
| 1 | **Hero** | Eyebrow "Avadiya Spiritual Retreat · Maligawila". H1 "Four days off the grid". Line: "Gift yourself the gift of presence." Buttons: "See dates" (→ #dates), "Ask a question". Next-date chip (reuse from home hero). | Old site | `AWD_RIVERBATH_IMG_001` (river) or `AWD_TREEHUG_IMG_001` (giant tree) |
| 2 | **Sticky section nav** | Dates · Included · A day · Stay · Food · Getting there · FAQ | — | — |
| 3 | **Who it's for** | 3 short points: first-timers welcome · small groups (max N) · for anyone who needs to slow down and unplug. | **Needed: group size** | — |
| 4 | **Dates & prices** `#dates` | Same data as home (`getUpcomingRetreats(10)`), full list. Row: dates, name, 4 days, USD 250 all inclusive, status, spots, "Bring a friend 20% off", Reserve button. Empty state: "Tell me the next dates". | `data/retreats.ts` | — |
| 5 | **What's included** `#included` | Icon list (from old site): extended daily yoga, pranayama & meditation · yoga philosophy for daily life · river time · guided jungle walks · Ayurvedic garden & medicinal plants · vegetarian meals, herbal food & drinks · accommodation · transport from Maligawila temple · tree planting / karma yoga. **Not included:** travel to Maligawila, (others). | Old site · **Needed: nights, exclusions** | Small icons |
| 6 | **A day at the retreat** `#day` | Time-of-day rhythm, 6 steps on a vertical timeline: First light · Morning · Midday · Afternoon · Dusk · Night — one line + photo each. | Old site + **Needed: real timings** | `OWY_YOGA_IMG_049` (waterfall meditation), `AWD_YOGA_IMG_001`, `AWD_ACCOMODATION_IMG_018` (cooking), `AWD_RIVERBATH_IMG_004`, `AWD_PUJA_IMG_003` (fire), `AWD_ACCOMODATION_IMG_004` (night sky) |
| 7 | **The 4 days** | Day 1 arrival & welcome circle → Day 2–3 full practice days (river, jungle walk, garden, puja) → Day 4 closing circle & departure. Accordion. | **Needed: real itinerary** | — |
| 8 | **Where you stay** `#stay` | Photo grid (Lightbox) + room types (shared/private?), beds, bathroom, mosquito nets, power/solar, "no Wi-Fi by design". | **Needed: room details** | `AWD_ACCOMODATION_IMG_002`, `_003` (huts), `_009` (house), `_011` (bed), `_012`, `_016` (interior), `_026` (lounge), `_028` (stone path) |
| 9 | **Food** `#food` | "Our food doesn't come from a supermarket": vegetarian, herbal, from the garden, cooked by amma in traditional Sri Lankan style with ancient tools. Dietary needs handled? | Social posts · **Needed: dietary info** | `AWD_ACCOMODATION_IMG_017` (coconut), `_018` (amma), `IMG_2613` (garden), `AWD_GARDEN_IMG_001` |
| 10 | **Rituals & community** | Puja ceremonies, kirtan, tree planting (karma yoga), meeting the village. Short text + 3 photos. | Old site "Karma Yoga" | `AWD_PUJA_IMG_001`, `AWD_TREEPLANTING_IMG_005`, `AWD_GUESTS_IMG_001` |
| 11 | **Getting there** `#getting-there` | From Ella / Colombo / airport: time, options (bus, tuk-tuk, taxi), pickup at Maligawila temple (included). MapFacade of Maligawila. | Old site · **Needed: travel times, options** | Map |
| 12 | **What to bring** | Checklist: comfortable clothes, sandals, torch, swimwear for the river, refillable bottle, insect repellent, an open mind. | **Confirm with Christina** | — |
| 13 | **Booking & cancellation** | 3 steps: WhatsApp → confirm & pay deposit → arrive. Deposit amount, payment method, cancellation terms in plain language. | **Needed** | — |
| 14 | **Other experiences** *(decision)* | Ayurveda Garden, Wild Living Retreat as priced retreat types (cards) — or removed. | **Decision** | `IMG_2613`, `IMG_7442` |
| 15 | **Ravana Falls — coming Jan 2027** *(decision)* | Photo, 2 lines, "Get notified" (WhatsApp or newsletter). | **Needed: photo + details** | — |
| 16 | **Retreat FAQ** | No experience needed? Is there Wi-Fi/phone signal? Solo travellers? Dietary needs? Can I arrive late / leave early? Weather? | **Needed: answers** | — |
| 17 | **Booking band** | WhatsApp: "Hi, I'm interested in the retreat on [dates]." + "Send an inquiry". | — | — |

## Build notes

- Reuse `UpcomingRetreats` with a `limit` and `showAll` prop rather than copying it.
- Long page: SectionNav highlights the current section (IntersectionObserver, small client component).
- Timeline for "A day" is a vertical list on mobile and alternating left/right on desktop.
- Social posts (`Social content/Avadiya/...png`) contain text baked into the image — use the raw photos instead, and reuse the captions as copy.

## Content needed from Christina

- [ ] Nights included (3?) and group size max
- [ ] Real 4-day itinerary and daily timings
- [ ] Room types, bathrooms, what's provided
- [ ] Dietary options
- [ ] Travel times + options from Ella / Colombo / airport; meeting time at Maligawila temple
- [ ] Deposit amount, payment methods, cancellation terms
- [ ] Next retreat dates for 2027
- [ ] Decision on Ayurveda Garden / Wild Living / Sadhana offers
- [ ] Ravana Falls details

## Done when

- [ ] A visitor can answer "what's included, when, how do I get there, how do I pay" without messaging
- [ ] Every date row has a pre-filled Reserve link and Event JSON-LD
- [ ] No section ships with an empty heading — missing content is hidden, not stubbed
