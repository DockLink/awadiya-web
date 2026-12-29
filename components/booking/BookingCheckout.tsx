"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { sendBooking } from "@/app/book/actions";
import { site } from "@/data/site";
import {
  BOOKING_EXPERIENCE,
  bookingSummary,
  bookingTotal,
  canPayOnline,
  classWhen,
  describeBooking,
  firstOpenDay,
  formatMoney,
  guestLimit,
  MAX_BOOKING_MESSAGE,
  placesLabel,
  validateDetails,
  validateSelection,
  type Bookable,
  type BookingField,
  type BookingState,
  type BookingValues,
} from "@/lib/booking";
import { waLink } from "@/lib/whatsapp";
import { placeholderFor } from "@/lib/cms/ella-types";
import { ArrowRight, Check, WhatsAppIcon } from "@/components/ui/Icons";
import { GuestStepper, useNow } from "@/components/booking/controls";
import { ClassFinder } from "@/components/booking/ClassFinder";
import { Turnstile } from "@/components/booking/Turnstile";
import { nowInSriLanka } from "@/lib/class-time";

const STEPS = [
  { id: "booking", label: "Your booking" },
  { id: "details", label: "Your details" },
  { id: "review", label: "Review & send" },
] as const;
type StepId = (typeof STEPS)[number]["id"];

const SELECTION_FIELDS: BookingField[] = ["item", "date", "guests", "experience"];

const input =
  "mt-2 block w-full rounded-xl border border-forest/15 bg-white px-4 py-3.5 text-base text-ink placeholder:text-muted/60 transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 aria-[invalid=true]:border-clay aria-[invalid=true]:ring-clay/15";

function Field({ id, label, optional, error, hint, children }: { id: string; label: string; optional?: boolean; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-forest">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </div>
  );
}

const ErrorText = ({ id, children }: { id?: string; children: ReactNode }) => (
  <p id={id} className="mt-1.5 text-sm font-medium text-clay-dark">
    {children}
  </p>
);

/**
 * The booking page: choose → details → review & send. Pre-filled from the URL the
 * booking cards link to: /book?item=retreat:awakening-2026-12&guests=2
 * Sends a request (no payment) to the Server Action in app/book/actions.ts, or, for an Ella
 * class or a retreat when `onlinePay` is on, starts a OnePay card payment and sends the browser there.
 * With `turnstileSiteKey`, the review step shows Cloudflare's bot check and sending waits for it.
 */
export function BookingCheckout({ items, onlinePay = false, turnstileSiteKey = null }: { items: Bookable[]; onlinePay?: boolean; turnstileSiteKey?: string | null }) {
  const params = useSearchParams();
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;
  const now = useNow();
  const [state, action, pending] = useActionState<BookingState, FormData>(sendBooking, { status: "idle" });

  const bookable = items.filter((i) => i.status !== "full");
  const initialItem = bookable.find((i) => i.id === params.get("item"));
  const initialGuests = Math.min(Math.max(1, Number(params.get("guests")) || 1), initialItem ? guestLimit(initialItem, params.get("date") ?? undefined) : 10);

  const [itemId, setItemId] = useState(initialItem?.id ?? "");
  const [guests, setGuests] = useState(initialGuests);
  const [pickedDate, setPickedDate] = useState(params.get("date") ?? "");
  const [experience, setExperience] = useState("");
  const [details, setDetails] = useState({ name: "", phone: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<BookingField, string>>>({});
  const [step, setStep] = useState<StepId>(initialItem ? (initialItem.dates.mode === "weekly" && !params.get("date") ? "booking" : "details") : "booking");
  const startedAt = useRef(0);
  const [humanToken, setHumanToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const waitingForCheck = Boolean(turnstileSiteKey) && !humanToken;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const movedRef = useRef(false);

  const item = items.find((i) => i.id === itemId);
  // A class with no day picked yet defaults to the next day it can still be booked.
  const date = item?.dates.mode === "weekly" ? pickedDate || firstOpenDay(now, item) || "" : "";
  const offerPay = onlinePay && canPayOnline(item);
  // Card payment is the only way to book when it is available; requests are for bookings that can't be paid online.
  const payNow = offerPay;
  // No more guests than the places left (in this class that day, or on these retreat dates).
  const maxGuests = item ? guestLimit(item, date || undefined) : 10;
  const values: BookingValues = { item: itemId, guests: String(guests), date, experience, ...details, pay: payNow ? "online" : "later" };
  const index = STEPS.findIndex((s) => s.id === step);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Move focus to the new step's heading, for keyboard and screen reader users.
  useEffect(() => {
    if (!movedRef.current) return;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  // Payment started: go to OnePay's secure page.
  useEffect(() => {
    if (state.status === "pay") window.location.assign(state.url);
  }, [state]);

  // The server used up the bot check's token: get a new one for the next try.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the action result
    if (state.status === "failed" || state.status === "invalid") setTurnstileReset((n) => n + 1);
  }, [state]);

  // Server said something is off: show its errors on the right step.
  useEffect(() => {
    if (state.status !== "invalid") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the action result
    setErrors(state.errors);
    const onSelection = Object.keys(state.errors).some((k) => SELECTION_FIELDS.includes(k as BookingField));
    movedRef.current = true;
    setStep(onSelection ? "booking" : "details");
  }, [state]);

  const go = (to: StepId) => {
    movedRef.current = true;
    setStep(to);
  };

  const nextFromBooking = () => {
    const e = validateSelection(values, item, nowInSriLanka());
    setErrors(e);
    if (Object.keys(e).length === 0) go("details");
  };
  const nextFromDetails = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateDetails(values);
    setErrors(errs);
    if (Object.keys(errs).length === 0) go("review");
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = { ...validateSelection(values, item, nowInSriLanka()), ...validateDetails(values) };
    setErrors(errs);
    if (Object.keys(errs).length) {
      go(Object.keys(errs).some((k) => SELECTION_FIELDS.includes(k as BookingField)) ? "booking" : "details");
      return;
    }
    if (!payNow || waitingForCheck) return;
    const fd = new FormData(e.currentTarget);
    fd.set("started_at", String(startedAt.current));
    if (humanToken) fd.set("cf-turnstile-response", humanToken);
    startTransition(() => action(fd));
  };

  const setDetail = (k: keyof typeof details) => (e: { target: { value: string } }) => {
    setDetails((d) => ({ ...d, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const describedBy = (f: BookingField, hint = false) => (errors[f] ? `${id(f)}-error` : hint ? `${id(f)}-hint` : undefined);

  if (state.status === "pay") {
    return (
      <div role="status" className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center ring-1 ring-forest/10 sm:p-12">
        <p className="font-serif text-3xl text-forest">Taking you to secure payment…</p>
        <p className="mt-3 text-muted">
          Your reference is <span className="font-semibold tracking-wider text-forest">{state.reference}</span>. If nothing happens,{" "}
          <a href={state.url} className="font-medium text-clay underline-offset-4 hover:underline">
            continue to OnePay
          </a>
          .
        </p>
      </div>
    );
  }

  if (state.status === "sent") {
    return <Confirmed name={state.name} reference={state.reference} item={item} values={values} />;
  }

  const waFallback = item ? waLink(`Hi, I'd like to book:\n\n${bookingSummary(item, values)}`) : waLink("Hi, I'd like to make a booking: ");

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
      <div className="min-w-0">
        {/* Progress */}
        <ol className="flex items-center gap-2 text-sm sm:gap-3" aria-label="Booking steps">
          {STEPS.map((s, i) => {
            const done = i < index;
            const current = i === index;
            return (
              <li key={s.id} className="flex min-w-0 items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  disabled={!done}
                  onClick={() => go(s.id)}
                  aria-current={current ? "step" : undefined}
                  className="flex min-w-0 items-center gap-2 disabled:cursor-default"
                >
                  <span
                    className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                      current ? "bg-forest text-sand" : done ? "bg-moss/20 text-forest" : "bg-stone text-muted"
                    }`}
                  >
                    {done ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className={`truncate ${current ? "font-medium text-forest" : done ? "text-forest underline-offset-4 hover:underline" : "text-muted"} ${current ? "" : "hidden sm:inline"}`}>
                    {s.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && <span aria-hidden className="h-px w-5 shrink-0 bg-forest/20 sm:w-10" />}
              </li>
            );
          })}
        </ol>

        <form onSubmit={submit} noValidate className="mt-8">
          {/* Everything the action needs, whichever step is showing. */}
          <input type="hidden" name="item" value={itemId} />
          <input type="hidden" name="guests" value={guests} />
          <input type="hidden" name="date" value={date} />
          <input type="hidden" name="experience" value={experience} />
          <input type="hidden" name="name" value={details.name} />
          <input type="hidden" name="phone" value={details.phone} />
          <input type="hidden" name="email" value={details.email} />
          <input type="hidden" name="message" value={details.message} />
          <input type="hidden" name="pay" value={values.pay} />
          <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
            <label>
              Leave this empty <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          {step === "booking" && (
            <section aria-labelledby={id("h-booking")} className="scroll-mt-28 animate-[step-in_0.45s_ease-out_both]">
              <h2 id={id("h-booking")} ref={headingRef} tabIndex={-1} className="text-4xl outline-none">
                What would you like to book?
              </h2>
              <ItemChooser
                items={items}
                value={itemId}
                date={date}
                onChange={(v, d) => {
                  setItemId(v);
                  if (d !== undefined) setPickedDate(d);
                  const next = items.find((i) => i.id === v);
                  if (next) setGuests((g) => Math.min(g, guestLimit(next, d ?? (next.dates.mode === "weekly" ? date : undefined))));
                  setErrors((x) => ({ ...x, item: undefined, date: undefined, guests: undefined }));
                }}
              />
              {errors.item && <ErrorText>{errors.item}</ErrorText>}
              {errors.date && !item && <ErrorText>{errors.date}</ErrorText>}

              {item && (
                <div className="mt-8 space-y-6 rounded-2xl bg-white p-5 ring-1 ring-forest/10 sm:p-7">
                  {item.dates.mode === "weekly" ? (
                    <div>
                      <p className="text-sm font-medium text-forest">Your class</p>
                      <p className="mt-1 font-serif text-2xl text-ink">{item.title}</p>
                      <p className="text-sm text-muted">{date ? classWhen(item, date) : "Choose a day and class time above."}</p>
                      {errors.date && <ErrorText>{errors.date}</ErrorText>}
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-medium text-forest">Your dates</p>
                      <p className="mt-1 font-serif text-2xl text-ink">{item.when}</p>
                      <p className="text-sm text-muted">{item.meta}</p>
                    </div>
                  )}
                  <div className="border-t border-forest/10 pt-6">
                    <GuestStepper id={id("guests")} value={guests} onChange={(n) => (setGuests(n), setErrors((x) => ({ ...x, guests: undefined })))} max={maxGuests} label="How many of you?" />
                    {errors.guests && <ErrorText>{errors.guests}</ErrorText>}
                    {guests >= maxGuests && maxGuests < item.maxGuests && (
                      <p className="mt-2 text-sm text-clay-dark">
                        Only {maxGuests} {maxGuests === 1 ? "place" : "places"} left{item.dates.mode === "weekly" ? " in this class" : ""}.
                      </p>
                    )}
                    {guests >= item.maxGuests && maxGuests >= item.maxGuests && (
                      <p className="mt-2 text-sm text-muted">
                        A bigger group?{" "}
                        <a href={waLink(`Hi, we're a group of more than ${item.maxGuests} for ${item.title}. `)} target="_blank" rel="noopener noreferrer" className="font-medium text-clay underline-offset-4 hover:underline">
                          Message us
                        </a>{" "}
                        and we&rsquo;ll plan it together.
                      </p>
                    )}
                  </div>
                  <fieldset className="border-t border-forest/10 pt-6">
                    <legend className="text-sm font-medium text-forest">
                      Your yoga practice <span className="font-normal text-muted">(optional)</span>
                    </legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {BOOKING_EXPERIENCE.map((o) => (
                        <button
                          key={o}
                          type="button"
                          aria-pressed={experience === o}
                          onClick={() => setExperience((e) => (e === o ? "" : o))}
                          className={`rounded-full border px-4 py-2 text-sm transition-colors ${experience === o ? "border-forest bg-forest text-sand" : "border-forest/15 text-forest hover:border-forest/50"}`}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}

              <StepActions>
                <button type="button" onClick={nextFromBooking} className={primaryBtn}>
                  Continue <ArrowRight className="size-4" />
                </button>
              </StepActions>
            </section>
          )}

          {step === "details" && (
            <section aria-labelledby={id("h-details")} className="scroll-mt-28 animate-[step-in_0.45s_ease-out_both]">
              <h2 id={id("h-details")} ref={headingRef} tabIndex={-1} className="text-4xl outline-none">
                Who&rsquo;s booking?
              </h2>
              <p className="mt-2 text-muted">We&rsquo;ll use these to confirm your place. We never share them.</p>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field id={id("name")} label="Your name" error={errors.name}>
                    <input id={id("name")} className={input} value={details.name} onChange={setDetail("name")} autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={describedBy("name")} />
                  </Field>
                </div>
                <Field id={id("phone")} label="WhatsApp or phone" error={errors.phone} hint="With country code, e.g. +44 7700 900123">
                  <input id={id("phone")} className={input} type="tel" inputMode="tel" value={details.phone} onChange={setDetail("phone")} autoComplete="tel" required aria-invalid={Boolean(errors.phone)} aria-describedby={describedBy("phone", true)} />
                </Field>
                <Field id={id("email")} label="Email" optional={!payNow} error={errors.email} hint={payNow ? "Your payment receipt goes here" : "For a copy of your request"}>
                  <input id={id("email")} className={input} type="email" inputMode="email" value={details.email} onChange={setDetail("email")} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={describedBy("email", true)} />
                </Field>
                <div className="sm:col-span-2">
                  <Field id={id("message")} label="Anything we should know?" optional error={errors.message} hint="Dietary needs, injuries, arrival plans, questions…">
                    <textarea id={id("message")} rows={4} maxLength={MAX_BOOKING_MESSAGE} className={input} value={details.message} onChange={setDetail("message")} aria-invalid={Boolean(errors.message)} aria-describedby={describedBy("message", true)} />
                  </Field>
                </div>
              </div>
              <StepActions onBack={() => go("booking")}>
                <button type="button" onClick={nextFromDetails} className={primaryBtn}>
                  Review your request <ArrowRight className="size-4" />
                </button>
              </StepActions>
            </section>
          )}

          {step === "review" && item && (
            <section aria-labelledby={id("h-review")} className="scroll-mt-28 animate-[step-in_0.45s_ease-out_both]">
              <h2 id={id("h-review")} ref={headingRef} tabIndex={-1} className="text-4xl outline-none">
                {payNow ? "Check and pay" : "Check and send"}
              </h2>
              <dl className="mt-8 divide-y divide-forest/10 rounded-2xl bg-white ring-1 ring-forest/10">
                <ReviewRow label="Booking" value={describeBooking(item, values)} onEdit={() => go("booking")} />
                <ReviewRow label="Guests" value={`${guests} ${guests === 1 ? "guest" : "guests"}${experience ? ` · ${experience}` : ""}`} onEdit={() => go("booking")} />
                <ReviewRow label="Name" value={details.name} onEdit={() => go("details")} />
                <ReviewRow label="Contact" value={[details.phone, details.email].filter(Boolean).join(" · ")} onEdit={() => go("details")} />
                {details.message && <ReviewRow label="Note" value={details.message} onEdit={() => go("details")} />}
              </dl>

              {offerPay ? (
                <div className="mt-6 rounded-2xl border border-forest bg-white p-5 ring-2 ring-forest/15">
                  <p className="font-medium text-ink">Pay now by card</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {formatMoney(bookingTotal(item, guests), item.currency)}, securely with OnePay. Your place is booked straight away.
                  </p>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl bg-forest p-6 text-sand">
                  <p className="font-medium">Book this one on WhatsApp.</p>
                  <p className="mt-1 text-sm text-sand/80">
                    Card payment isn&rsquo;t available for this booking right now. Send your details on WhatsApp and we&rsquo;ll confirm your place and how to pay. {site.replyTime}
                  </p>
                </div>
              )}

              {turnstileSiteKey && payNow && <Turnstile siteKey={turnstileSiteKey} action="booking" onToken={setHumanToken} resetKey={turnstileReset} />}

              {state.status === "failed" && (
                <div role="alert" className="mt-6 rounded-2xl border border-clay/30 bg-clay/5 p-5">
                  <p className="font-medium text-clay-dark">{state.reason}</p>
                  <a href={waFallback} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-medium text-white hover:bg-whatsapp-dark">
                    <WhatsAppIcon /> Send it on WhatsApp
                  </a>
                </div>
              )}

              <StepActions onBack={() => go("details")}>
                {payNow ? (
                  <button type="submit" disabled={pending || waitingForCheck} className={`${primaryBtn} disabled:opacity-60`}>
                    {pending ? "Starting payment…" : `Pay ${formatMoney(bookingTotal(item, guests), item.currency)}`}
                    {!pending && <ArrowRight className="size-4" />}
                  </button>
                ) : (
                  <a href={waFallback} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-medium text-white hover:bg-whatsapp-dark">
                    <WhatsAppIcon /> Send it on WhatsApp
                  </a>
                )}
              </StepActions>
              {payNow && <p className="mt-4 text-sm text-muted">
                Prefer to chat?{" "}
                <a href={waFallback} target="_blank" rel="noopener noreferrer" className="font-medium text-whatsapp-dark underline-offset-4 hover:underline">
                  Send the same request on WhatsApp
                </a>
              </p>}
            </section>
          )}
        </form>
      </div>

      <Summary item={item} guests={guests} date={date} payNow={payNow} onlinePay={onlinePay} />
    </div>
  );
}

const primaryBtn = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-clay px-7 font-medium text-white transition-colors hover:bg-clay-dark";

function StepActions({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-4">
      {children}
      {onBack && (
        <button type="button" onClick={onBack} className="min-h-12 px-2 font-medium text-forest underline-offset-4 hover:underline">
          ← Back
        </button>
      )}
    </div>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start gap-4 p-5">
      <dt className="w-24 shrink-0 text-sm text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 whitespace-pre-line break-words text-ink">{value}</dd>
      <button type="button" onClick={onEdit} className="text-sm font-medium text-clay underline-offset-4 hover:underline">
        Edit<span className="sr-only"> {label.toLowerCase()}</span>
      </button>
    </div>
  );
}

/** Retreats as a radio-style list; Ella classes as a day → class time finder. */
function ItemChooser({ items, value, date, onChange }: { items: Bookable[]; value: string; date: string; onChange: (id: string, date?: string) => void }) {
  const retreats = items.filter((i) => i.kind === "retreat");
  const classes = items.filter((i) => i.kind === "class");
  return (
    <div className="mt-6 space-y-8">
      {retreats.length > 0 && (
        <fieldset>
          <legend className="text-xs font-semibold uppercase tracking-[0.18em] text-moss">Retreats at Avadiya, Maligawila</legend>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {retreats.map((i) => {
                const selected = i.id === value;
                const full = i.status === "full";
                return (
                  <button
                    key={i.id}
                    type="button"
                    disabled={full}
                    onClick={() => onChange(i.id)}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors disabled:opacity-50 ${
                      selected ? "border-forest bg-white ring-2 ring-forest/15" : "border-forest/15 bg-white/60 hover:border-forest/40 hover:bg-white"
                    }`}
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                      <Image src={i.images[0].src} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-ink">{i.title}</span>
                      <span className="block truncate text-sm text-muted">{i.when}</span>
                      <span className="block text-sm font-medium text-forest">
                        {full ? "Fully booked" : `${formatMoney(i.price, i.currency)} ${i.unit}`}
                      </span>
                      {!full && placesLabel(i) && <span className="block text-xs text-muted">{placesLabel(i)}</span>}
                    </span>
                    <span className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full border ${selected ? "border-forest bg-forest text-sand" : "border-forest/30"}`}>
                      {selected && <Check className="size-3" />}
                    </span>
                  </button>
                );
              })}
          </div>
        </fieldset>
      )}
      {classes.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-moss">Classes at 1 World Yoga, Ella</p>
          <div className="mt-3 rounded-2xl bg-white p-5 ring-1 ring-forest/10 sm:p-6">
            <ClassFinder items={classes} itemId={value} date={date} onChange={(id, d) => onChange(id, d)} />
          </div>
        </div>
      )}
    </div>
  );
}

function Summary({ item, guests, date, payNow, onlinePay }: { item?: Bookable; guests: number; date: string; payNow: boolean; onlinePay: boolean }) {
  return (
    <aside aria-label="Your booking" className="lg:sticky lg:top-28 lg:self-start">
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-forest/10">
        {item ? (
          <>
            <div className="relative aspect-[16/9]">
              <Image src={item.images[0].src} alt={item.images[0].alt} fill placeholder={placeholderFor(item.images[0].src)} sizes="(min-width: 1024px) 22rem, 100vw" className="object-cover" />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">{item.dates.mode === "weekly" ? (date ? classWhen(item, date) : "Choose a day") : item.when}</p>
              <p className="mt-1.5 font-serif text-2xl leading-tight text-forest">{item.title}</p>
              <p className="mt-0.5 text-sm text-muted">{item.meta}</p>
              <dl className="mt-5 space-y-2 border-t border-forest/10 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">
                    {formatMoney(item.price, item.currency)} × {guests} {guests === 1 ? "guest" : "guests"}
                  </dt>
                  <dd className="tabular-nums text-ink">{formatMoney(bookingTotal(item, guests), item.currency)}</dd>
                </div>
                {item.priceNote && <p className="text-xs text-muted">{item.priceNote[0].toUpperCase() + item.priceNote.slice(1)}</p>}
                {item.offer && (
                  <p className="rounded-lg bg-clay/10 px-3 py-2 text-xs font-medium text-clay-dark">
                    {payNow ? `${item.offer}: message us on WhatsApp before you pay and we’ll apply it` : `${item.offer}, applied when we confirm`}
                  </p>
                )}
                <div className="flex justify-between border-t border-forest/10 pt-3 text-base">
                  <dt className="font-medium text-forest">{payNow ? "Total" : "Estimated total"}</dt>
                  <dd className="font-semibold tabular-nums text-forest">{formatMoney(bookingTotal(item, guests), item.currency)}</dd>
                </div>
              </dl>
            </div>
          </>
        ) : (
          <div className="p-6">
            <p className="font-serif text-2xl text-forest">Your booking</p>
            <p className="mt-2 text-sm text-muted">Choose a retreat or a class to see your total here.</p>
          </div>
        )}
      </div>
      <ul className="mt-5 space-y-2.5 px-1 text-sm text-muted">
        {(payNow || (!item && onlinePay)
          ? ["Card payment on OnePay’s secure page", "Your place is booked once it goes through", "We never see or store your card details"]
          : ["Book on WhatsApp", "A real person confirms your place", "We usually reply within 24 hours"]
        ).map((t) => (
          <li key={t} className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-moss" /> {t}
          </li>
        ))}
      </ul>
    </aside>
  );
}

function Confirmed({ name, reference, item, values }: { name: string; reference: string; item?: Bookable; values: BookingValues }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className="mx-auto max-w-2xl animate-[step-in_0.5s_ease-out_both] rounded-3xl bg-white p-8 text-center ring-1 ring-forest/10 sm:p-12">
      <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-moss/15 text-moss">
        <Check className="size-7" />
      </span>
      <h2 ref={ref} tabIndex={-1} className="mt-6 text-4xl outline-none sm:text-5xl">
        Thank you{name ? `, ${name.split(" ")[0]}` : ""}
      </h2>
      <p className="mt-4 text-lg text-muted">
        We have your request{item ? ` for ${describeBooking(item, values)}` : ""}. We&rsquo;ll confirm your place and how to pay. {site.replyTime}
      </p>
      <p className="mt-6 inline-flex rounded-full bg-stone px-4 py-2 text-sm text-forest">
        Your reference: <span className="ml-1.5 font-semibold tracking-wider">{reference}</span>
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <a href={waLink(`Hi, I just sent booking request ${reference}. `)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-medium text-white hover:bg-whatsapp-dark">
          <WhatsAppIcon /> Say hello on WhatsApp
        </a>
        <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-full border border-forest/30 px-6 font-medium text-forest hover:bg-forest hover:text-sand">
          Back to home
        </Link>
      </div>
    </div>
  );
}
