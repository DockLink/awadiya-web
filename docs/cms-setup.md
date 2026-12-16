# CMS setup: Ella Classes page

The Ella Classes page (`/ella-yoga-classes`) is now edited at **`/admin/ella`**, with content stored in Supabase.
Until Supabase is connected, the page keeps showing the content from `data/*.ts`, so nothing breaks.

## 1. Create the Supabase project (once)

1. Create a project at https://supabase.com (region: Singapore or Mumbai is closest to Sri Lanka).
2. **SQL Editor → New query**: paste and run `supabase/migrations/0001_ella_cms.sql`.
3. Run `supabase/seed/ella.sql` the same way. This copies today's Ella content in. You can run it again to reset the Ella page to the original content.
4. **Project Settings → API**: copy the Project URL and the anon / publishable key into `.env.local` (see `.env.example`):

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```

5. Restart `yarn dev`.

## 2. Add an admin

1. Supabase → **Authentication → Users → Add user**: enter the email and a password, and tick "Auto confirm".
2. SQL Editor:

   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'name@example.com';
   ```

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

Saving makes the change live straight away (`updateTag("ella")`). Past special classes and closures drop off on their own (the page refreshes hourly).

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

## 5. Files

| File | What it does |
|---|---|
| `supabase/migrations/0001_ella_cms.sql` | Tables, Row Level Security, photo bucket |
| `supabase/seed/ella.sql` | Today's Ella content |
| `lib/cms/ella.ts` | Reads the page content (cached, tag `ella`); falls back to `data/*.ts` |
| `lib/cms/ella-fallback.ts` | The fallback content |
| `lib/cms/ella-types.ts` | Content types |
| `lib/admin/ella-schemas.ts` | What each admin form may save (validation) |
| `app/admin/ella/actions.ts` | Save / delete / show-hide / reorder (Server Actions, admin only) |
| `app/admin/ella/page.tsx`, `components/admin/*` | The admin screens |
| `app/admin/login/*`, `lib/admin/auth.ts`, `proxy.ts` | Sign in and admin-only access |

Other pages still read `data/*.ts`. Note `site.prices.ellaDropInLkr` (in `data/site.ts`) is still used on the home page; the Ella page and booking cards use the price set in the CMS.
