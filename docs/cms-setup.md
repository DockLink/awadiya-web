# CMS setup

Editable so far, with content stored in Supabase:

| Page | Edit at |
|---|---|
| Ella Classes (`/ella-yoga-classes`) | **`/admin/ella`** |
| Retreats (`/retreats`), plus the retreat dates shown on Home, Ella, Contact and `/book` | **`/admin/retreats`** |
| Donate (`/donate`): campaigns, gifts and automatic totals | **`/admin/donate`** |

Until Supabase is connected, the pages keep showing the content from `data/*.ts`, so nothing breaks.

## 1. Create the Supabase project (once)

1. Create a project at https://supabase.com (region: Singapore or Mumbai is closest to Sri Lanka).
2. **Project Settings → Database → Connect**: copy the two pooler connection strings into `.env` (see `.env.example`):
   - `DATABASE_URL`: transaction pooler, port 6543, with `?pgbouncer=true` (the app)
   - `DIRECT_URL`: session pooler, port 5432 (migrations)
3. Create the database and fill in today's content:

   ```sh
   yarn db:migrate   # tables, Row Level Security, photo bucket, campaign totals (prisma/migrations)
   yarn db:seed      # today's content (prisma/seed/*.sql), only for pages that are still empty
   ```

   `yarn db:seed --force` resets every page to the original content and deletes edits made in the CMS. **Don't use `--force` once real gifts are recorded: it deletes them.**
4. **Project Settings → API**: copy the Project URL and the anon / publishable key into `.env.local` (see `.env.example`):

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```

5. Restart `yarn dev`.

## 2. Add an admin

1. Put the account in `.env`:

   ```
   ADMIN_EMAIL=name@example.com
   ADMIN_PASSWORD=at-least-8-characters
   ```

2. `yarn db:seed:admin`: creates the Supabase user (already confirmed) and adds it to `public.admins`. Safe to re-run; `--reset-password` sets an existing user's password to `ADMIN_PASSWORD`. You can remove `ADMIN_PASSWORD` from `.env` afterwards.

   For more admins, change `ADMIN_EMAIL` / `ADMIN_PASSWORD` and run it again, or by hand: add the user in **Authentication → Users** and run
   `insert into public.admins (user_id, email) select id, email from auth.users where email = 'name@example.com';`

3. Sign in at `/admin/login`.

To remove someone: `delete from public.admins where email = 'name@example.com';`
To turn off public sign-ups: **Authentication → Sign In / Providers → Email → Allow new users to sign up: off**. Admins are only ever added by hand.

## 3. What can be edited at /admin/ella

| Tab | Edits |
|---|---|
| Class types | Add, rename, describe, photo, bookable on/off, show/hide, reorder, delete |
| Weekly timetable | Class name, type, days, start time, length, level, teacher |
| Special classes | Dated one-off classes: title, date, time, length, price, teacher, details, photo, open / few / full / cancelled |
| Closed days | Dates the shala is closed (hidden in the booking day picker, noted on the timetable) |
| Prices | Drop-in, packs, private sessions; highlight one |
| Teachers | Name, role, bio, styles, photo; show on Ella / Our Story |
| Shala photos | Upload, describe, tile size, reorder |
| FAQ | Questions and answers |
| Quick facts & steps | Strip under the reviews; "How to join" steps |
| Details & booking | Opening hours, drop-in price, walk-ins, payment methods, what to bring, facilities, address, map, directions, booking days ahead, most guests, Google title/description |
| Page text | Every heading, intro, photo and WhatsApp message on the page; show/hide each section |

## 3b. What can be edited at /admin/retreats

| Tab | Edits |
|---|---|
| Dates | Add / edit / remove dates: retreat type, first and last day, open / few spots / full, spots left (0 = full), price, price note, offer, guide, location, card text, most guests. Empty fields use the retreat type's values |
| Retreat types | E.g. Awakening Retreat: name, summary, days, nights, price, offer, largest group, guide. Hiding a type hides its dates |
| Day by day | Day-by-day plan per retreat type (section hidden while empty) |
| Included | Included and not-included lists (`{price}` in the intro shows the lowest upcoming price) |
| Who it's for | The points, photo and closing line |
| A day at the retreat | Timeline moments: time of day, title, text, photo |
| Rooms & food | Room facts, room photos (tile sizes), dietary note, food photos |
| Rituals | Cards with photos |
| Getting there | Meeting point, map, directions link, what to bring, journeys (from / how long / how) |
| Booking & terms | Deposit, payment and cancellation terms (shown under the dates), booking-card photos, "How to book" steps |
| Ravana Falls | Teaser banner: label (e.g. Coming January 2027), text, on/off |
| FAQ | Questions and answers |
| Page text & Google | Every heading, intro, photo and WhatsApp message; show/hide each section; Google title and description |

## 3c. What can be edited at /admin/donate

| Tab | Edits |
|---|---|
| Campaigns | Add / edit / hide campaigns: title, tag (Relief, Trees…), summary, photo, goal, status (open / starting soon / completed), start and end dates, location, "what a gift does" lines (`1,000 = one native sapling`), outcome for completed campaigns. Each shows its raised amount, donors and % |
| Gifts | Record each gift: campaign, amount, date, how it was given, donor name (private), reference, number of donors, confirmed or not, private note. A totals table per campaign |
| Bank & amounts | Bank details, note under them, the amount buttons in the Donate window, smallest gift |
| Promises | The three promises under the top of the page |
| Other ways to help | The ticked points, the share message (`{link}` = page address), heading and photo |
| FAQ | Questions and answers |
| Page text & Google | Every heading, intro, photo and WhatsApp message; show/hide sections; Google title and description |

**Totals add up automatically.** A campaign's raised amount and donor count are the sum of its *confirmed* gifts; nobody types them in. Untick "Confirmed" while waiting for a transfer to arrive. The seed enters each sample campaign's earlier total as one "Opening total" gift, so the progress bars start where they were. The sample campaigns in the seed are placeholders: replace them with real ones.

**Privacy.** Gifts (donor names, notes) can only be read by admins. The public site only receives each campaign's totals, through the database function `campaign_totals()`. A campaign with recorded gifts can't be deleted, only hidden, so no gift is lost by accident.

Saving makes the change live straight away: each save expires the page's cache tag (`updateTag("ella")`, `updateTag("retreats")` or `updateTag("donate")`). Past special classes and closures drop off on their own (the page refreshes hourly).

Photos are uploaded to the Supabase Storage bucket `media` (JPG, PNG, WebP up to 10 MB). iPhone HEIC photos need exporting as JPG first.

## 4. Before deploying to Cloudflare (required)

Right now `open-next.config.ts` uses `staticAssetsIncrementalCache`: pages are frozen at build time and **edits would only appear after the next deploy**. To make admin saves go live in production, switch to the R2 cache with a tag cache:

1. Create the R2 bucket: `npx wrangler r2 bucket create awadiya-web-cache`
2. `open-next.config.ts`:

   ```ts
   import { defineCloudflareConfig } from "@opennextjs/cloudflare";
   import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
   import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";
   import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

   export default defineCloudflareConfig({
     incrementalCache: r2IncrementalCache,
     tagCache: doShardedTagCache({ baseShardSize: 12 }),
     queue: doQueue,
     enableCacheInterception: true,
   });
   ```

3. `wrangler.jsonc`: add the bucket and Durable Objects exactly as described at https://opennext.js.org/cloudflare/caching (bindings `NEXT_INC_CACHE_R2_BUCKET`, `NEXT_TAG_CACHE_DO_SHARDED`, `NEXT_CACHE_DO_QUEUE`, plus the `migrations` block).
4. Add the two `NEXT_PUBLIC_SUPABASE_*` values to `.env.local` (or `.env.production`) on the machine that runs `yarn deploy`: they are built into the site.
5. Deploy, edit something in `/admin/ella`, and check the live page shows it.

## 5. Changing the database

Always through Prisma, never by hand in the SQL Editor:

1. Edit `prisma/schema.prisma`.
2. `mkdir prisma/migrations/0002_<what-changed>` and `yarn -s db:migrate:new > prisma/migrations/0002_<what-changed>/migration.sql`
   (it writes the SQL that turns the live database into the schema).
3. A new table needs Row Level Security, grants and the `updated_at` trigger: append them to that `migration.sql`, copying the pattern in `0001_init`.
4. `yarn db:migrate`, then `yarn db:generate` (also runs on `yarn install`).

`yarn db:status` shows which migrations are applied; `yarn db:studio` opens a data browser.

## 6. Files

| File | What it does |
|---|---|
| `prisma/schema.prisma` | The database tables (Prisma) |
| `prisma/migrations/*/migration.sql` | Applied by `yarn db:migrate`: tables, plus the CHECK constraints, Row Level Security, grants, triggers, functions and photo bucket that Prisma can't describe |
| `prisma/seed/ella.sql`, `retreats.sql`, `donate.sql`, `prisma/seed.mts` | Today's content (`yarn db:seed`) |
| `prisma.config.ts`, `lib/db.ts` | Prisma setup; `db` is a server-only Prisma client (bypasses Row Level Security) |
| `lib/cms/ella.ts`, `lib/cms/retreats.ts`, `lib/cms/donate.ts` | Read each page's content (cached, tags `ella` / `retreats` / `donate`); fall back to `data/*.ts` |
| `lib/cms/*-fallback.ts`, `lib/cms/*-types.ts` | Fallback content and content types |
| `lib/retreats.ts` | `getUpcomingRetreats()` for Home, Ella, Contact and booking, now from the CMS |
| `lib/admin/schemas.ts` | What each admin form may save (validation) |
| `app/admin/actions.ts` | Save / delete / show-hide / reorder / page text / settings for every page (Server Actions, admin only) |
| `app/admin/*/page.tsx`, `components/admin/*` | The admin screens |
| `app/admin/login/*`, `lib/admin/auth.ts`, `proxy.ts` | Sign in and admin-only access |

Other pages still read `data/*.ts`. `site.prices` in `data/site.ts` is still used on the home page cards; the Ella and Retreats pages and the booking cards use the prices set in the CMS. `site.donationBank` is only the fallback: bank details are set in /admin/donate.
