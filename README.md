# Avadiya website

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript.

```bash
yarn dev      # http://localhost:3000
yarn build    # production build
yarn start    # serve the production build
```

## Everyday edits

| To change… | Edit |
|---|---|
| Phone, WhatsApp, email, addresses, socials, prices | `data/site.ts` |
| Retreat dates, status (`open` / `few` / `full`), spots left | `data/retreats.ts` (past dates hide automatically) |
| Home page FAQ | `data/faq.ts` |
| Guest reviews (section hidden while empty) | `data/reviews.ts` |
| Ella class timetable (page shows "message us" while empty) | `data/schedule.ts` |
| Ella prices, payment methods, walk-in policy, directions, facilities | `data/ella.ts` |
| Teachers | `data/teachers.ts` |
| Gallery photos, alt text, categories, YouTube videos (section hidden while empty) | `data/gallery.ts` |
| Our Story: story text, opening quote, timeline years, vision, mission, values, team | `data/story.ts` |
| Retreat page: inclusions, itinerary, rooms, travel, deposit & cancellation, Ravana Falls (empty items stay hidden) | `data/retreat.ts` |
| Logo | `components/ui/Logo.tsx` |

## Home page images

Web-ready copies live in `public/images/home/`. To swap one, replace the file keeping the **same name**; sizes, crops and AVIF/WebP versions are handled automatically.

| File | Shot | Shape |
|---|---|---|
| `hero.jpg` | Wide, calm: shala or jungle, space for text bottom-left | Landscape, ≥ 2400px wide |
| `ella-studio.jpg` | Class in the Ella shala | Portrait-ish, ≥ 1200px |
| `avadiya-retreat.jpg` | Retreat grounds | Portrait-ish, ≥ 1200px |
| `day-first-light.jpg` / `day-morning.jpg` / `day-afternoon.jpg` / `day-evening.jpg` | One per time of day | Portrait 3:4, ≥ 1000px |
| `christina.jpg` | Portrait of Christina | Portrait 4:5, ≥ 1000px |
| `og-home.jpg` | Link-preview image | Exactly 1200 × 630 |
| `interlude.jpg` | Full-width river scene | Landscape, ≥ 2400px wide |
| `life-*.jpg` | "Life at Avadiya" mosaic | Any, ≥ 1400px |

Update the matching `alt` text in `components/home/*.tsx` if the new photo shows something different.

## Adding or changing images

Originals → web images are listed in `scripts/image-manifest.mjs`. Add a line, then run
`node scripts/prepare-images.mjs` (macOS; `--force` rebuilds existing files).

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL (default `https://avadiya.com`) |
| `NEXT_PUBLIC_NEWSLETTER_ACTION` | Form endpoint (Mailchimp/Brevo/Formspree). Footer signup appears once set. |
| `RESEND_API_KEY` | Sends the Contact page inquiry form by email ([resend.com](https://resend.com), free tier). Without it, the form shows guests a one-tap WhatsApp/email fallback with their message. |
| `CONTACT_TO_EMAIL` | Where inquiries go (default: the email in `data/site.ts`). |
| `CONTACT_FROM_EMAIL` | Sender on a domain verified in Resend, e.g. `Avadiya <hello@avadiya.com>`. Also turns on the automatic "We got your message" reply to guests. Without it, Resend's test sender is used, which only delivers to the Resend account's own email. |
| `ONEPAY_APP_ID`, `ONEPAY_APP_TOKEN`, `ONEPAY_HASH_SALT` | OnePay card payments (from the OnePay portal → Developer Configurations → IPG Apps → ⋮ → View). With all three (and `SUPABASE_SECRET_KEY`) set, the booking page offers "Pay now by card" for Ella classes (LKR) and retreats (USD: ask OnePay to enable USD on the merchant account), and the Donate dialog offers "Give by card" (LKR; paid gifts are added to the campaign total as method `online`). Payments are stored in `online_payments`; OnePay's callback URL is `https://<site>/api/payments/onepay/callback`. |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile, the bot check on the booking form (Cloudflare dashboard → Turnstile → Add widget, with your site's domain). Set both or neither: with neither the check is off; with only one, bookings are refused. |
| `ONEPAY_SITE_URL` | Public HTTPS address OnePay returns guests to (default: the site URL). Set it to a tunnel URL when testing locally. |
| `ONEPAY_TEST_MODE` | `1` marks payment emails "[TEST]". Remove when live. |

See `docs/homepage-plan.md` for the full content plan.


// add test comment