# Ella Classes: API layer + OnePay payments

Companion to `docs/cms-plan.md` (Phase 2, Ella). Covers:

1. The database tables for the Ella page
2. The API layer: public reads, availability, booking, admin CRUD
3. Paying for a class online with **OnePay** (onepay.lk)

---

## 1. Shape of the layer

```
app/api/...            thin HTTP route handlers (validate → call service → JSON)
lib/ella/              service layer: all business rules, used by routes, server components and server actions
  queries.ts           cached reads (use cache + cacheTag("ella"))
  availability.ts      occurrences + spots left (never cached)
  bookings.ts          create / confirm / cancel / expire
  admin.ts             CRUD for styles, sessions, events, closures, prices, settings
  schemas.ts           zod schemas, shared by API + admin forms
lib/payments/onepay.ts OnePay client: createCheckout, getStatus, refund, hash
lib/supabase/          server client (user session), admin client (service role, server only)
```

Rules:

- **Pages don't call their own API over HTTP.** Server components call `lib/ella/queries.ts` directly; the `/api` routes exist for the admin UI, the booking form and any future app.
- **The browser never sends a price.** The server works out the amount from the database every time.
- **Admin writes** check the Supabase session + `is_admin()` (RLS enforces it again), then call `revalidateTag("ella")`.
- New dependency: `zod` for validation.

---

## 2. Tables

Content tables from `cms-plan.md` §7 (`class_styles`, `class_sessions`, `class_events`, `class_closures`, `price_items`) plus:

```sql
-- One row: the page's switches and small lists
create table ella_settings (
  id int primary key default 1 check (id = 1),
  walk_ins_welcome boolean,                 -- null = not confirmed
  walking_directions text default '',
  facilities text[] default '{}',
  what_to_bring text[] default '{}',
  payment_methods text[] default '{}',      -- shown as "We accept: …"
  booking_days_ahead int default 14,
  guide_text text default 'the 1 World Yoga teachers',
  default_capacity int default 15,          -- spots per class if not set on the session
  max_guests_per_booking int default 10,
  payment_mode text default 'online_optional'
    check (payment_mode in ('online_required','online_optional','pay_at_shala')),
  hold_minutes int default 30,              -- how long an unpaid booking keeps its spots
  updated_at timestamptz default now()
);

alter table class_sessions add column capacity int;   -- null = default_capacity

create table class_bookings (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,           -- 'AV-7K3Q9'
  session_id uuid references class_sessions(id),
  event_id uuid references class_events(id),
  class_date date not null,
  start_time time not null,
  guests int not null check (guests between 1 and 20),
  unit_price_lkr int not null,              -- copied at booking time
  total_lkr int not null,
  first_name text not null, last_name text not null,
  email text not null, phone text not null, -- phone in E.164: +9477…
  country text, message text,
  status text not null default 'pending_payment' check (status in
    ('pending_payment','confirmed','pay_at_shala','cancelled','expired','refunded','attended','no_show')),
  hold_expires_at timestamptz,
  admin_notes text,
  created_at timestamptz default now(),
  check ((session_id is null) <> (event_id is null))   -- exactly one
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references class_bookings(id),
  provider text not null default 'onepay',
  amount text not null,                     -- exactly as sent, e.g. '7000.00'
  currency text not null default 'LKR',
  provider_txn_id text unique,              -- OnePay ipg_transaction_id
  status text not null default 'created' check (status in ('created','paid','failed','refund_requested','refunded')),
  paid_at timestamptz,
  raw_create jsonb, raw_status jsonb,
  created_at timestamptz default now()
);

create table payment_events (               -- every callback, kept for debugging
  id bigserial primary key,
  provider text, payload jsonb, received_at timestamptz default now()
);
```

RLS: `class_bookings`, `payments`, `payment_events` have **no public policies**. Only the server (service-role client) and admins touch them.

Spots taken for one class on one day = sum of `guests` where status in (`confirmed`, `pay_at_shala`) **or** (`pending_payment` and `hold_expires_at > now()`). Create bookings in a Postgres function (`create_class_booking(...)`) that locks the session row (`select … for update`) so two people can't take the last spot at the same moment.

---

## 3. Endpoints

### Public

| Method | Path | Does | Cache |
|---|---|---|---|
| GET | `/api/ella` | Everything the page shows: styles, timetable, upcoming events, prices, settings, teachers, FAQ | Cached, tag `ella` |
| GET | `/api/ella/availability?from=2027-01-05&days=7` | Real class occurrences per day (timetable + events − closures) with `spotsLeft`, `price`, `bookable` | Not cached |
| POST | `/api/ella/bookings` | Create a booking (see §4). Returns `{ reference, next: "pay" \| "done", paymentUrl? }` | — |
| GET | `/api/ella/bookings/:reference?email=` | Status for the return page; needs the matching email | — |
| POST | `/api/payments/onepay/callback` | OnePay webhook (see §4.3) | — |

### Admin (Supabase login + admin only)

| Method | Path | Does |
|---|---|---|
| GET / POST | `/api/admin/ella/styles` | List / add class types |
| PATCH / DELETE | `/api/admin/ella/styles/:id` | Rename, edit description/photo, publish/hide, delete (blocked if it has bookings: hide instead) |
| POST | `/api/admin/ella/styles/reorder` | `{ ids: [...] }` |
| GET / POST / PATCH / DELETE | `/api/admin/ella/sessions[/:id]` | Weekly timetable |
| GET / POST / PATCH / DELETE | `/api/admin/ella/events[/:id]` | Dated special classes; cancelling one with bookings asks to notify/refund |
| GET / POST / DELETE | `/api/admin/ella/closures[/:id]` | Closed days |
| GET / POST / PATCH / DELETE | `/api/admin/ella/prices[/:id]` | Prices and class packs |
| GET / PATCH | `/api/admin/ella/settings` | Walk-ins, directions, facilities, what to bring, payment methods, payment mode, days ahead… |
| PATCH | `/api/admin/pages/ella/sections/:key` | Headings, intros, hero, booking band |
| CRUD | `/api/admin/faqs?page=ella`, `/api/admin/people` | Shared with other pages |
| POST | `/api/admin/media/upload-url` | Signed Supabase Storage upload URL |
| GET | `/api/admin/ella/bookings?date=&status=` | Class list for a day (who's coming, paid or not) |
| PATCH | `/api/admin/ella/bookings/:id` | Mark attended / no-show, cancel, notes |
| POST | `/api/admin/ella/bookings/:id/refund` | OnePay refund (live payments only) |

Every write: validate with zod → service function → `revalidateTag("ella")` → `{ data }` or `{ error: { field, message } }` with 400 / 401 / 403 / 404 / 409 (e.g. "class full").

---

## 4. Booking and payment with OnePay

### 4.1 OnePay facts (from docs.onepay.lk)

| Item | Value |
|---|---|
| Create checkout | `POST https://api.onepay.lk/v3/checkout/link/` |
| Auth | `Authorization: <App Token>` header + `app_id` in body |
| Body | `app_id`, `amount` (2 decimals, e.g. `"3500.00"`), `currency` (`"LKR"`), `hash`, `reference`, `customer_first_name`, `customer_last_name`, `customer_phone_number` (E.164 `+94771234567`), `customer_email`, `transaction_redirect_url` (HTTPS), optional `additionalData` |
| Hash | `SHA256(app_id + currency + amount + HASH_SALT)`, hex. `amount` must be **exactly** the same text as in the body |
| Response | contains `redirect_url` (send the guest there) and `ipg_transaction_id` |
| Status | `POST https://api.onepay.lk/v3/transaction/status/` with `app_id`, `onepay_transaction_id` → `status` (true = paid), `amount`, `currency`, `paid_on` |
| Callback | Set in OnePay portal → App section. POST JSON `transaction_id`, `status` (1 = success), `status_message`, `additional_data` |
| Refund | `POST https://api.onepay.lk/v3/transaction/refund/`: `app_id`, `onepay_transaction_id`, `refund_reason` (`REQUESTED_BY_CUSTOMER` …), optional partial `amount`. Live payments only |
| Test cards | Visa 4508 7500 1574 1019, Master 5123 4500 0000 0008, exp 01/39, CVV 100 |
| Currency | Ella classes are LKR. Fine on every plan. (USD for retreats needs the Essential plan and CBSL rules: domestic customers can't be charged USD) |

**Not in OnePay's docs, check with sandbox credentials or OnePay support before going live:**
- exact JSON path of `redirect_url` / `ipg_transaction_id` in the create response
- query parameters added when the guest is sent back to `transaction_redirect_url`
- how sandbox vs live is chosen (separate credentials, same URL?)
- any callback signature. None is documented, so **the callback is never trusted alone** (see 4.3)
- whether `amount` as a JSON string is accepted (the hash needs `"3500.00"`; a JSON number would turn into `3500`)

### 4.2 Flow

```
Guest                     Our server                         OnePay
 │ pick class, day,          │                                   │
 │ guests, details ─────────►│ POST /api/ella/bookings           │
 │                           │ 1 validate, look up price, check  │
 │                           │   spots (DB function, row lock)   │
 │                           │ 2 insert booking pending_payment, │
 │                           │   hold_expires_at = now()+30 min  │
 │                           │ 3 insert payment 'created'        │
 │                           │ 4 hash + create checkout ────────►│
 │                           │◄──────────── redirect_url, txn id │
 │◄──── { paymentUrl } ──────│ 5 save provider_txn_id            │
 │ redirected to OnePay ─────┼──────────────────────────────────►│ card entry
 │                           │◄── POST callback (txn id) ────────│
 │                           │ 6 log payload, call status API ──►│
 │                           │◄──────── status true, amount ─────│
 │                           │ 7 amount+currency match? → paid,  │
 │                           │   booking confirmed, emails       │
 │◄── redirected to /book/return?ref=AV-… ───────────────────────│
 │                           │ 8 if still pending: status API    │
 │  "You're booked" page ◄───│   (same confirm function)         │
```

- **Pay at the shala:** when `payment_mode` is `online_optional`, the form offers "Pay online" or "Pay at the shala". The second skips steps 3–7 and the booking is `pay_at_shala`. `online_required` hides that option; `pay_at_shala` turns online payment off.
- **Free or zero total** (e.g. admin booking): no payment step.

### 4.3 Callback rules (`/api/payments/onepay/callback`)

1. Save the raw body in `payment_events`.
2. Find the payment by `transaction_id`; unknown → return 200 and stop.
3. **Ask OnePay** via the status API. Only `status: true` with the same `amount` and `currency` we stored counts as paid. The callback's own `status` field is never enough.
4. One function `confirmPayment(paymentId)` does: payment → `paid`, booking → `confirmed`, clear the hold, send emails (Resend: guest receipt + team notice), `revalidateTag("ella-availability")`. It is **idempotent**: running it twice does nothing the second time. The callback, the return page and the cron all call it.
5. Always answer 200 quickly. Use the service-role Supabase client here (there's no logged-in user).
6. If payment comes in **after** the hold expired and the class filled up: mark `confirmed` anyway if spots allow, otherwise flag for the team (admin dashboard "needs attention") and refund.

### 4.4 Scheduled job (Cloudflare Cron Trigger, every 10 min)

- Bookings `pending_payment` past `hold_expires_at`: check OnePay status once more; paid → `confirmPayment`, else → `expired` (spots free again).
- Daily: email the team tomorrow's class list.

### 4.5 `lib/payments/onepay.ts` (sketch)

```ts
import "server-only";

const BASE = "https://api.onepay.lk/v3";
const { ONEPAY_APP_ID, ONEPAY_APP_TOKEN, ONEPAY_HASH_SALT } = process.env;

const toAmount = (lkr: number) => lkr.toFixed(2); // "3500.00", used in BOTH hash and body

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function call(path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { Authorization: ONEPAY_APP_TOKEN!, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`OnePay ${path} ${res.status}: ${JSON.stringify(json)}`);
  return json;
}

export async function createCheckout(p: {
  totalLkr: number; reference: string; bookingId: string; returnUrl: string;
  firstName: string; lastName: string; email: string; phone: string;
}) {
  const amount = toAmount(p.totalLkr);
  const currency = "LKR";
  const hash = await sha256Hex(`${ONEPAY_APP_ID}${currency}${amount}${ONEPAY_HASH_SALT}`);
  const raw = await call("/checkout/link/", {
    app_id: ONEPAY_APP_ID, amount, currency, hash, reference: p.reference,
    customer_first_name: p.firstName, customer_last_name: p.lastName,
    customer_phone_number: p.phone, customer_email: p.email,
    transaction_redirect_url: p.returnUrl, additionalData: p.bookingId,
  });
  // TODO: confirm exact paths in sandbox
  const redirectUrl = raw?.data?.gateway?.redirect_url ?? raw?.redirect_url;
  const txnId = raw?.data?.ipg_transaction_id ?? raw?.ipg_transaction_id;
  if (!redirectUrl || !txnId) throw new Error("OnePay: unexpected create response");
  return { amount, currency, redirectUrl, txnId, raw };
}

export const getStatus = (txnId: string) =>
  call("/transaction/status/", { app_id: ONEPAY_APP_ID, onepay_transaction_id: txnId });

export const refund = (txnId: string, reason = "REQUESTED_BY_CUSTOMER", amountLkr?: number) =>
  call("/transaction/refund/", {
    app_id: ONEPAY_APP_ID, onepay_transaction_id: txnId, refund_reason: reason,
    ...(amountLkr != null && { is_partially: true, amount: toAmount(amountLkr) }),
  });
```

Secrets (`.dev.vars` locally, `wrangler secret put` in production; never `NEXT_PUBLIC_`):
`ONEPAY_APP_ID`, `ONEPAY_APP_TOKEN`, `ONEPAY_HASH_SALT`, `SUPABASE_SERVICE_ROLE_KEY`.

---

## 5. Changes to existing code

| File | Change |
|---|---|
| `data/ella.ts`, `data/schedule.ts`, `data/teachers.ts` | Become seed data only |
| `lib/booking-catalog.ts` → `getClassBookables()` | Read styles/sessions/events from `lib/ella/queries.ts`; a class card's date picker uses `/api/ella/availability` so guests pick a **real time**, not just a day |
| `components/booking/BookingCheckout.tsx` | Add time choice, "Pay online / Pay at the shala", redirect to `paymentUrl` |
| `app/book/actions.ts` | Class bookings go through `lib/ella/bookings.ts` (retreats keep the email flow until Phase 3) |
| `app/book/return/page.tsx` (new) | "Payment received / still processing / didn't go through" by `ref` |
| `components/ella/Sections.tsx` | `Schedule`, `Prices`, `HowToJoin` exist but aren't on the page yet: render them, fed from Supabase |
| `app/privacy/page.tsx` | Mention OnePay processes card payments |
| `open-next.config.ts`, `wrangler.jsonc` | R2 cache + tag cache (cms-plan §2.4); cron trigger for §4.4 |

---

## 6. Build order

1. Supabase tables + RLS + `create_class_booking` function; seed from `data/*.ts`.
2. `lib/ella/queries.ts` + `GET /api/ella`; switch the Ella page to it (no visual change).
3. Admin CRUD endpoints + admin screens.
4. Availability endpoint + booking without payment (`pay_at_shala`).
5. OnePay with **sandbox** credentials: create → redirect → callback → status → confirm → return page. Test success, decline, closing the tab, double callback, hold expiry, class filling up during payment.
6. Cron, refunds, admin class list.
7. Switch to live credentials, one real LKR payment + refund, then launch.

## 7. To get from OnePay before step 5

- Sandbox and live **App ID, App Token, Hash Salt**
- Callback URL set to `https://<domain>/api/payments/onepay/callback`
- Answers to the "Not in OnePay's docs" list in §4.1
- Plan choice: Standard (3.50%, LKR) is enough for Ella classes
