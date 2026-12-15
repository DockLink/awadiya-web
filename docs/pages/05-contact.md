# Page plan — Contact & Book (`/contact`)

**Visitor:** has decided, or nearly — every "Book" button lands here.
**Job:** three ways to reach Christina, fastest first, with an honest reply time. Booking stays a conversation; no accounts, no checkout.
**Success:** WhatsApp taps + form submissions that include dates and group size.

## SEO

- Title: `Book a Class or Retreat | Contact Avadiya`
- Description: `Book a yoga class in Ella or a retreat at Avadiya. WhatsApp +94 77 712 3511 or send an inquiry — we reply within 24 hours.`
- JSON-LD: `ContactPage` + both `LocalBusiness` entries (already in layout).

## Sections

| # | Section | Content | Photo |
|---|---|---|---|
| 1 | **Heading** | Eyebrow "Contact", H1 "Book or ask a question", reply time "Usually within 24 hours, Sri Lanka time". Short PageHero with soft photo. | `OWY_PEOPLE_IMG_008` (warm group selfie) or `OWY_YOGASHALA_IMG_008` |
| 2 | **Three ways** | Three cards, fastest first: **WhatsApp** (button + number, "fastest") · **Email** avadiya@gmail.com · **Inquiry form** (scrolls to form). | — |
| 3 | **Inquiry form** | Fields: Name* · Email* · WhatsApp number (optional) · Interested in* (Ella class / Retreat — date list from `data/retreats.ts` / Ravana Falls / Other) · Preferred dates · Number of people · Message*. Consent line linking to Privacy. | — |
| 4 | **Locations** | Two cards with MapFacade, address, hours, "Get directions": 1 World Yoga Ella · Avadiya, Maligawila. Ravana Falls card added when open. | Map statics |
| 5 | **Getting there** | One paragraph per location, linking to Retreats `#getting-there` for full detail. | — |
| 6 | **Small FAQ** | "How soon will you reply?" · "Do I need to pay now?" · "Can I just walk in for a class?" | — |

## Form behaviour

- **Recommended stack:** Next.js Server Action → email via **Resend** (free tier is plenty) to avadiya@gmail.com, plus an automatic "We got your message" reply to the guest. Alternative with no backend code: Formspree.
- Validation on both client (instant) and server (trusted). Clear inline error messages.
- Spam: hidden honeypot field + minimum time-to-submit check; no CAPTCHA puzzles.
- After sending: success message in place, with the WhatsApp button as "faster option".
- If the email service fails: show the error and offer WhatsApp/email — never lose the message silently.
- Pre-fill from links: `/contact?interest=retreat&dates=2026-12-17` from Reserve buttons.
- Form data handling described on `/privacy`.

## Build notes

- Form is a client component using `useActionState`; the action lives in `app/contact/actions.ts`.
- Environment variables: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`.
- Rate-limit by IP in the action (simple in-memory or Vercel KV) to stop floods.

## Decisions / content needed

- [ ] Build the form at launch, or WhatsApp + email only?
- [ ] OK to use Resend (needs an account + sending domain), or Formspree?
- [ ] Real reply time to promise
- [ ] Domain email (e.g. hello@avadiya.com) before launch, or keep avadiya@gmail.com?

## Done when

- [ ] A test inquiry reaches the inbox and the guest gets the auto-reply
- [ ] Form works with keyboard only and with a screen reader (labels, error announcements)
- [ ] Spam test (bot fills honeypot) is silently rejected
