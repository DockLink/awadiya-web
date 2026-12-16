# Page plan — Donate (`/donate`)

**Visitor:** a past guest, a follower on Instagram/Facebook, or someone in Sri Lanka who heard about a campaign (Cyclone Ditwah relief, tree planting, dana for the village…). Often arrives from a WhatsApp or social link straight to one campaign.
**Job:** show every giving campaign Avadiya runs, how much each still needs, and let someone give in under a minute.
**Success:** confirmed donations, and campaigns reaching their goal.

Example: Tree planting, goal **LKR 200,000**. LKR 145,000 confirmed → the card shows *"LKR 145,000 raised of 200,000 · LKR 55,000 still needed · 73%"*.

---

## 1. How it works (the core rule)

- A campaign has a **goal** (LKR, whole rupees).
- **Raised** = sum of donations with status `confirmed` only. Pending, failed and cancelled never count.
- **Remaining** = `max(goal − raised, 0)`. **Percent** = `min(raised / goal, 1)`.
- A donation becomes `confirmed` in exactly two ways:
  1. **Online card / wallet payment** — confirmed by the payment gateway's server-to-server notification (never by the "thank you" redirect, which anyone can open).
  2. **Bank transfer or cash** — confirmed by the team in a small admin page after they see the money.

This is the main difference from bookings (`lib/booking.ts`), which are requests only. Donations take real money, so they need a database and a payment gateway.

---

## 2. Technical approach

The site runs on **Cloudflare Workers via OpenNext** (`wrangler.jsonc`), so stay inside Cloudflare:

| Need | Choice | Why |
|---|---|---|
| Database | **Cloudflare D1** (SQLite) | Free tier is plenty, binds straight into the Worker, no extra vendor. |
| Online payment | **PayHere** (payhere.lk) | Sri Lankan gateway: LKR, local + foreign Visa/Mastercard, Amex, eZ Cash, mCash, Genie. Has a webhook (`notify_url`) and a sandbox. Needs a merchant account (business registration). |
| Offline payment | Bank transfer + cash, confirmed in admin | Many local donors prefer bank transfer; no gateway fees. |
| Admin login | **Cloudflare Access** in front of `/admin/*` | Email allowlist (Christina + team), free, no login code to write. |
| Email | Existing Resend helper (`lib/mail.ts`) | Thank-you/receipt to donor, notification to team. |

Alternative if PayHere signup is slow: launch **bank transfer only** (phase 1 below) — the progress bar still works, the team just confirms each transfer by hand.

### Data

**Campaigns** — start in code, `data/campaigns.ts`, same pattern as `data/retreats.ts` (one object per campaign, a one-line edit to change status). Move to D1 + admin editing later only if the team wants to add campaigns without a developer.

```ts
export type CampaignStatus = "upcoming" | "active" | "funded" | "closed";

export type Campaign = {
  slug: string;                 // "tree-planting-2027"
  title: string;                // "Plant 500 trees in Maligawila"
  category: "relief" | "trees" | "dana" | "community" | "education";
  summary: string;              // 1–2 lines for the card
  story: string;                // longer text for the detail page (markdown or paragraphs)
  cover: StaticImageData; coverAlt: string;
  gallery?: { src: StaticImageData; alt: string }[];
  goalLkr: number;              // 200_000
  startDate: string;            // ISO, Sri Lanka time
  endDate?: string;             // fundraising deadline, optional
  eventDate?: string;           // when the planting / dana actually happens
  location?: string;
  status: CampaignStatus;       // "closed" hides the Donate button
  acceptAfterGoal: boolean;     // keep accepting once funded? (decision)
  impact?: { amountLkr: number; label: string }[]; // 1,000 → "one sapling and its care"
  updates?: { date: string; text: string; image?: StaticImageData }[]; // "Planted 120 trees today"
  outcome?: string;             // shown when finished: what the money did
};
```

**Donations** — D1 table (`migrations/0001_donations.sql`):

```sql
CREATE TABLE donations (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  reference          TEXT NOT NULL UNIQUE,      -- "AV-D-7K3Q9", also PayHere order_id
  campaign_slug      TEXT NOT NULL,
  amount_lkr         INTEGER NOT NULL CHECK (amount_lkr > 0),
  method             TEXT NOT NULL CHECK (method IN ('payhere','bank','cash')),
  status             TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending','confirmed','failed','cancelled','refunded')),
  donor_name         TEXT NOT NULL,
  donor_email        TEXT,
  donor_phone        TEXT,
  public_name        TEXT,                      -- null = "Anonymous" on the donor wall
  message            TEXT,                      -- optional public note
  gateway_payment_id TEXT,                      -- PayHere payment_id
  gateway_raw        TEXT,                      -- last notify payload (JSON), for disputes
  created_at         TEXT NOT NULL DEFAULT (datetime('now')),
  confirmed_at       TEXT,
  confirmed_by       TEXT                       -- admin email, for bank/cash
);
CREATE INDEX idx_donations_campaign_status ON donations (campaign_slug, status);
```

Totals query (one round trip for all cards):

```sql
SELECT campaign_slug, SUM(amount_lkr) AS raised, COUNT(*) AS donors
FROM donations WHERE status = 'confirmed' GROUP BY campaign_slug;
```

### Files to add

| File | Purpose |
|---|---|
| `data/campaigns.ts` | Campaign list (above). |
| `lib/donations.ts` | Shared types, `formatLkr`, `campaignProgress(goal, raised)`, form validation (no server-only code, like `lib/booking.ts`). |
| `lib/db.ts` | `server-only`. `getDb()` via `getCloudflareContext().env.DB`; `getCampaignTotals()`, `createDonation()`, `confirmDonation()`, `listDonations()`. |
| `lib/payhere.ts` | `server-only`. Checkout hash, notify signature check (node `crypto` md5 — works with `nodejs_compat`). |
| `app/donate/page.tsx` | All campaigns. |
| `app/donate/[slug]/page.tsx` | One campaign + donate form. |
| `app/donate/actions.ts` | Server Action `startDonation`. |
| `app/donate/thank-you/page.tsx` | Return page (`?ref=`), shows status, never confirms anything itself. |
| `app/api/payhere/notify/route.ts` | Webhook: verify, update status, revalidate. |
| `app/admin/donations/page.tsx` + `actions.ts` | Team page behind Cloudflare Access. |
| `components/donate/*` | `CampaignCard`, `ProgressBar`, `DonateForm`, `AmountPicker`, `DonorWall`, `CampaignUpdates`. |
| `migrations/0001_donations.sql` | Schema. |

Config: `wrangler d1 create avadiya-db`, add a `d1_databases` binding `DB` to `wrangler.jsonc`, run `yarn cf-typegen`. Secrets (`wrangler secret put` + `.dev.vars` locally): `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `PAYHERE_SANDBOX=true` until launch.

> Per `AGENTS.md`, read the Next 16 docs in `node_modules/next/dist/docs/` for caching/revalidation and route handlers before writing code — APIs differ from older Next.js.

---

## 3. Payment flows

### Online (PayHere)

1. Donor picks amount, fills name / email / phone (PayHere requires them), optional public name + message, "Show me as Anonymous" tick.
2. `startDonation` Server Action: honeypot + min-time check and rate limit (reuse from `app/book/actions.ts`), re-reads the campaign from `data/campaigns.ts` (never trust the browser), checks it's `active` and the amount is within limits, inserts a `pending` row with a new reference, returns the PayHere checkout fields including
   `hash = UPPER(md5(merchant_id + order_id + amount.toFixed(2) + "LKR" + UPPER(md5(merchant_secret))))`.
3. Browser auto-submits a POST form to `https://sandbox.payhere.lk/pay/checkout` (live: `https://www.payhere.lk/pay/checkout`) with `return_url=/donate/thank-you?ref=…`, `cancel_url=/donate/<slug>`, `notify_url=/api/payhere/notify`.
4. **Webhook** `/api/payhere/notify` (form-encoded POST):
   - verify `md5sig = UPPER(md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + UPPER(md5(secret))))`; reject otherwise;
   - load the row by `order_id`; check amount and currency match the stored row;
   - `status_code` 2 → `confirmed`, 0 → stay `pending`, −1 → `cancelled`, −2 → `failed`, −3 → `refunded`;
   - idempotent: a repeat notify for an already-confirmed row does nothing;
   - on first confirm: revalidate the donate pages' cache, email the donor a receipt and the team a notice (failures logged, not fatal);
   - always answer 200 quickly.
5. Thank-you page reads the row by `ref`: "Thank you — confirmed" or "We're confirming your payment, this page updates in a moment" (light polling for ~30 s).

### Bank transfer

1. Same form, method "Bank transfer". A `pending` row is created.
2. Screen shows the bank details (from `data/site.ts`) and "Use reference **AV-D-7K3Q9**", plus a WhatsApp button pre-filled "I've sent LKR 5,000 for the tree planting, reference AV-D-7K3Q9" so they can send the slip.
3. Team sees the money → admin page → **Confirm**. Counts toward the total from that moment.
4. Pending transfers older than 14 days: admin can mark `cancelled`.

### Cash / in-person (e.g. at the shala)

Admin page "Add donation" → method `cash`, created already `confirmed`.

---

## 4. Pages and sections

### `/donate` — all campaigns

| # | Section | Content |
|---|---|---|
| 1 | **PageHero** | Eyebrow "Give with Avadiya". H1 e.g. "Small acts, shared". One line on why Avadiya gives back (karma yoga, the village, the forest). Photo: tree planting (`AWD_TREEPLANTING_IMG_*`). |
| 2 | **Trust strip** | 3 points: "Every rupee goes to the campaign" (if true — confirm), "Live totals, only confirmed gifts count", "Photos and updates after every event". |
| 3 | **Active campaigns** | Grid of `CampaignCard`, most urgent first (nearest end date, then lowest %). Category filter chips (All · Relief · Trees · Dana · Community) only if more than ~4 campaigns. |
| 4 | **Upcoming** | Cards without the Donate button: "Starts 1 Feb". |
| 5 | **Completed** | Smaller cards: final total, "Funded ✓", one-line outcome, link to the story with photos. This is the proof that makes new donors trust the active ones. |
| 6 | **Other ways to help** | Bank transfer details · volunteer at a tree planting (join on a retreat — link `/retreats`) · donate items (relief campaigns) via WhatsApp. |
| 7 | **FAQ** | Where does the money go? Is it safe to pay online? Can I donate from abroad (yes, card in LKR)? Can I get a receipt? Can I give anonymously? What if a campaign raises more than its goal? (`FaqList` + FAQPage JSON-LD) |
| 8 | **Band** | WhatsApp: "Hi, I'd like to know more about your donation campaigns." |

**`CampaignCard`:** cover photo · category chip · title · `ProgressBar` · "**LKR 145,000** raised of 200,000" · "LKR 55,000 still needed" (or "Goal reached 🎉") · donors count · "12 days left" / event date · **Donate** button → `/donate/<slug>`.

### `/donate/[slug]` — one campaign

| # | Section | Content |
|---|---|---|
| 1 | Header | Cover, title, category, location, event date. |
| 2 | **Progress panel** (sticky on desktop, beside the story) | Big bar, raised / goal / remaining, %, donors, days left, `DonateForm`. |
| 3 | Story | Why, what exactly the money buys, who it helps. |
| 4 | **Impact ladder** | "LKR 1,000 = one sapling and a year of care · 5,000 = a family's dry ration pack…" — each line is clickable and fills the amount. |
| 5 | Updates | Dated timeline with photos ("Planted the first 120 trees"). |
| 6 | Donor wall | Latest 20 confirmed: public name or "Anonymous", amount (optional — decision), message, "3 days ago". |
| 7 | Share | WhatsApp, Facebook, copy link. Open Graph image = cover + progress text. |
| 8 | Other campaigns | 2 other active cards. |

**`DonateForm`:** preset amounts LKR 1,000 / 2,500 / 5,000 / 10,000 + custom, and a **"Complete the goal — LKR 55,000"** button when the remainder is ≤ e.g. 50,000. Min LKR 100, max per online gift e.g. 500,000 (bigger → bank transfer). Method: Card / wallet (PayHere) · Bank transfer. Fields: name, email, phone, public name, message, anonymous tick. Works without JavaScript except the final PayHere auto-submit (fallback "Continue to payment" button).

**Closed / funded campaign:** form replaced by the outcome text, or by "Goal reached — gifts now go to <next campaign>" if `acceptAfterGoal` is false and there is a follow-on campaign.

### `/admin/donations` (team only)

- Tabs: Pending bank transfers · All · per campaign. Columns: date, reference, campaign, donor, amount, method, status.
- Actions: **Confirm**, **Mark cancelled**, **Refund** (record only — the refund itself is done in PayHere), **Add cash donation**, **Export CSV**.
- Every confirm records `confirmed_by` (from the `Cf-Access-Authenticated-User-Email` header). Validate the Access JWT in code too, so the page is safe even if the Access rule is misconfigured.
- Each change revalidates the public donate pages.

---

## 5. Site-wide changes

- `data/site.ts`: add `{ label: "Donate", href: "/donate" }` to `nav` (consider styling it as an outline button in `Header`), add `bank` details.
- `Footer`: Donate link.
- Home: optional "Featured campaign" strip under `UpcomingRetreats` (one `CampaignCard`, only when a campaign is active).
- Retreats page "Rituals & community" section: link the tree planting to its campaign.
- `app/sitemap.ts`: `/donate` and every non-draft campaign.
- `app/privacy/page.tsx`: donor data stored (name, email, phone, amount), why, how long, that PayHere handles card details (we never see them), donor wall is opt-in.
- `public/_headers`: allow the form POST to PayHere if a CSP `form-action` is set.

---

## 6. Freshness and caching

Totals change only when a donation is confirmed, so: render the donate pages from cache, tag the totals data (`donations`), and **revalidate that tag** in the webhook and admin actions. Visitors see the new total on the next load without hitting D1 on every page view. (Check the exact Next 16 API — `revalidateTag` / Cache Components — in `node_modules/next/dist/docs/` first.)

---

## 7. Security and correctness checklist

- [ ] Amount, campaign and status always come from the server/DB, never trusted from the form.
- [ ] Webhook signature verified, amount + currency compared, idempotent.
- [ ] `return_url` never marks anything confirmed.
- [ ] Merchant secret only in Worker secrets, never `NEXT_PUBLIC_*`.
- [ ] Amounts stored as integer rupees; displayed with `toLocaleString("en-LK")`.
- [ ] Rate limit + honeypot on the form (note: the current in-memory limiter is per Worker isolate — fine for spam, not a hard guarantee).
- [ ] `/admin/*` behind Cloudflare Access **and** JWT check; `noindex`.
- [ ] Donor email/phone never rendered publicly.
- [ ] Progress bar accessible: `role="progressbar"` with `aria-valuenow/min/max` and a text label, not colour alone.

---

## 8. Build order

**Phase 1 — Campaign pages + bank transfer (no gateway needed)**
1. D1 database, binding, migration, `lib/db.ts`.
2. `data/campaigns.ts` with 2–3 real campaigns.
3. `CampaignCard`, `ProgressBar`, `/donate`, `/donate/[slug]`.
4. `DonateForm` with bank transfer → pending row + reference + WhatsApp slip button.
5. `/admin/donations` behind Cloudflare Access: confirm, cancel, add cash, CSV.
6. Nav, footer, sitemap, privacy.
→ Live progress bars working from day one.

**Phase 2 — Online payments**
7. PayHere merchant account, sandbox keys.
8. `lib/payhere.ts`, checkout in `startDonation`, webhook, thank-you page.
9. Receipt + team emails via Resend.
10. Test every sandbox outcome (success, cancel, fail, duplicate notify, tampered amount), then switch to live keys with one small real donation.

**Phase 3 — Polish**
11. Updates timeline, donor wall, impact ladder, OG images with progress, home featured strip.
12. Optional: move campaigns to D1 with admin editing if the team adds campaigns often.

---

## 9. Decisions needed

- [ ] **Who receives the money** — Avadiya as a business, Christina personally, or a registered charity/society? Affects PayHere signup, bank account, receipt wording and what we may legally promise (don't claim tax deduction unless it's an approved charity).
- [ ] Payment gateway: PayHere (recommended) or bank transfer only at launch.
- [ ] Bank account details to publish.
- [ ] When a goal is reached: close the campaign, or keep accepting and say what the extra funds do?
- [ ] Show amounts on the donor wall, or names/messages only?
- [ ] Is any part of donations used for admin costs/gateway fees? Say it plainly on the page.
- [ ] Refund policy (one line).
- [ ] Who confirms bank transfers and how often.

## Content needed from Christina

- [ ] List of campaigns: title, goal in LKR, dates, location, what the money buys (e.g. Cyclone Ditwah relief, tree planting, village dana)
- [ ] Photos for each (`AWD_TREEPLANTING_IMG_*` exist for trees)
- [ ] Impact ladder figures ("LKR 1,000 = …")
- [ ] Results + photos for past campaigns (for the Completed section)
- [ ] Team emails for admin access

## Done when

- [ ] Every active campaign shows raised, goal and remaining that match confirmed donations exactly
- [ ] A donor can pay online in under a minute and the total updates without anyone touching it
- [ ] A bank transfer counts only after the team confirms it
- [ ] Sandbox tests pass for success, cancel, failure, duplicate and tampered notifications
- [ ] Completed campaigns show what the money did
