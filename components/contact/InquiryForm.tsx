"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { sendInquiry } from "@/app/contact/actions";
import { site } from "@/data/site";
import {
  EXPERIENCE_OPTIONS,
  inquirySummary,
  MAX_MESSAGE,
  PEOPLE_OPTIONS,
  validateInquiry,
  WHEN_OPTIONS,
  type InquiryField,
  type InquiryState,
  type InquiryValues,
} from "@/lib/inquiry";
import { waLink } from "@/lib/whatsapp";
import { ArrowRight, Check, WhatsAppIcon } from "@/components/ui/Icons";

type Option = { value: string; key: string };
type Group = "ella" | "retreat" | "ravana" | "other";
type StepId = "interest" | "retreat" | "people" | "when" | "experience" | "details";

const GROUPS: { key: Group; title: string; hint: string }[] = [
  { key: "ella", title: "A yoga class in Ella", hint: "Drop-in classes at our shala, every day" },
  { key: "retreat", title: "A retreat at Avadiya", hint: "Stay with us, practise and rest" },
  { key: "ravana", title: "Ravana Falls", hint: "Our new space, opening near the falls" },
  { key: "other", title: "Something else", hint: "Private class, group booking, a question…" },
];

const groupOf = (key: string): Group => (key.startsWith("retreat") ? "retreat" : (key as Group));

/** Which questions to ask, given the answers so far. */
function stepsFor(group: Group | null, interestKey: string, hasRetreatDates: boolean): StepId[] {
  const pickedRetreatDate = interestKey.startsWith("retreat:");
  return [
    "interest",
    ...(group === "retreat" && hasRetreatDates ? (["retreat"] as const) : []),
    "people",
    ...(pickedRetreatDate ? [] : (["when"] as const)),
    "experience",
    "details",
  ];
}

const input =
  "mt-2 block w-full rounded-xl border border-forest/15 bg-sand/40 px-4 py-3.5 text-base text-ink placeholder:text-muted/60 transition-colors focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/15 aria-[invalid=true]:border-clay aria-[invalid=true]:ring-clay/15";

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
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-clay-dark">
          {error}
        </p>
      )}
    </div>
  );
}

/** One answer card. Clicking it records the answer and moves on. */
function Choice({ selected, onClick, title, hint, letter }: { selected: boolean; onClick: () => void; title: string; hint?: string; letter: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-md hover:shadow-forest/5 ${
        selected ? "border-forest bg-forest text-sand shadow-md shadow-forest/10" : "border-forest/15 bg-white text-forest"
      }`}
    >
      <span
        aria-hidden
        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
          selected ? "bg-sand/15 text-sand" : "bg-stone/70 text-forest group-hover:bg-forest/10"
        }`}
      >
        {selected ? <Check className="size-4" /> : letter}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {hint && <span className={`mt-0.5 block text-sm ${selected ? "text-sand/75" : "text-muted"}`}>{hint}</span>}
      </span>
      <ArrowRight className={`size-4 shrink-0 transition-all ${selected ? "opacity-100" : "opacity-0 group-hover:translate-x-0.5 group-hover:opacity-60"}`} />
    </button>
  );
}

/**
 * Step-by-step inquiry: a few one-click questions, then name and phone, then send.
 * Sends to the Server Action in app/contact/actions.ts. Can be pre-filled from the URL:
 * /contact?interest=retreat&dates=2026-12-17
 */
export function InquiryForm({ options }: { options: Option[] }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(sendInquiry, { status: "idle" });
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef(false);

  const retreatOptions = options.filter((o) => o.key.startsWith("retreat"));
  const hasRetreatDates = retreatOptions.some((o) => o.key.includes(":"));

  // Answers
  const [group, setGroup] = useState<Group | null>(null);
  const [interestKey, setInterestKey] = useState("");
  const [people, setPeople] = useState("");
  const [dates, setDates] = useState("");
  const [customDates, setCustomDates] = useState("");
  const [experience, setExperience] = useState("");
  // Details
  const [details, setDetails] = useState({ name: "", phone: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<InquiryField, string>>>({});
  const [startedAt, setStartedAt] = useState("");
  const [step, setStep] = useState<StepId>("interest");

  const interest = options.find((o) => o.key === interestKey)?.value ?? "";
  const steps = stepsFor(group, interestKey, hasRetreatDates);
  const index = Math.max(0, steps.indexOf(step));
  const values: InquiryValues = { interest, people, dates, experience, ...details };

  const go = (to: StepId) => {
    movedRef.current = true;
    setStep(to);
  };
  const next = (from: StepId, g = group, key = interestKey) => {
    const s = stepsFor(g, key, hasRetreatDates);
    go(s[s.indexOf(from) + 1] ?? "details");
  };
  const back = () => go(steps[Math.max(0, index - 1)]);

  // Pre-fill from links like /contact?interest=retreat&dates=2026-12-17, and note when the form was opened.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const want = p.get("interest");
    const d = p.get("dates");
    const match = options.find((o) => (d && o.key === `${want}:${d}`) || o.key === want);
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from the URL after hydration */
    if (match) {
      const g = groupOf(match.key);
      setGroup(g);
      // A bare "retreat" link with dated retreats on offer still asks which one.
      if (g === "retreat" && hasRetreatDates && !match.key.includes(":")) setStep("retreat");
      else {
        setInterestKey(match.key);
        setStep("people");
      }
    }
    if (d && !match?.key.includes(":")) {
      setDates(d);
      setCustomDates(d);
    }
    setStartedAt(String(Date.now()));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [options, hasRetreatDates]);

  // Move focus to each new question so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (!movedRef.current) return;
    headingRef.current?.focus({ preventScroll: true });
    const top = formRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  // Server answers: show what went wrong, or focus the result.
  useEffect(() => {
    if (state.status === "invalid") {
      /* eslint-disable-next-line react-hooks/set-state-in-effect -- surface server-side checks in the form */
      setErrors(state.errors);
      const first = Object.keys(state.errors)[0] as InquiryField;
      if (["name", "phone", "email", "message"].includes(first)) {
        setStep("details");
      } else if (first === "interest") setStep("interest");
    } else if (state.status !== "idle") {
      statusRef.current?.focus();
    }
  }, [state]);

  const setDetail = (f: keyof typeof details, v: string) => {
    setDetails((d) => ({ ...d, [f]: v }));
    if (errors[f]) setErrors((e) => ({ ...e, [f]: undefined }));
  };
  const checkField = (f: InquiryField) => {
    const e = validateInquiry(values, options.map((o) => o.value));
    setErrors((prev) => ({ ...prev, [f]: e[f] }));
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateInquiry(values, options.map((o) => o.value));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      if (first === "interest") go("interest");
      else formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const data = new FormData(e.currentTarget);
    for (const [k, v] of Object.entries(values)) data.set(k, v ?? "");
    startTransition(() => action(data));
  };

  const a11y = (f: InquiryField, hint = false) => ({
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? `${id(f)}-error` : hint ? `${id(f)}-hint` : undefined,
  });

  if (state.status === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-3xl bg-white p-8 text-center ring-1 ring-forest/10 focus:outline-none sm:p-12 motion-safe:animate-[step-in_.45s_ease-out]">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-moss/15 text-moss">
          <Check className="size-8" />
        </span>
        <h3 className="mt-6 text-4xl">Thank you{state.name ? `, ${state.name.split(" ")[0]}` : ""}</h3>
        <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-muted">Your message is on its way. {site.replyTime}</p>
        <p className="mt-8 text-muted">In a hurry? WhatsApp is the fastest way to reach us.</p>
        <a href={waLink("Hi, I just sent an inquiry on your website about ")} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-medium text-white transition-colors hover:bg-whatsapp-dark">
          <WhatsAppIcon /> Message us on WhatsApp
        </a>
      </div>
    );
  }

  const letter = (i: number) => String.fromCharCode(65 + i);
  const progress = ((index + (step === "details" ? 0.5 : 0)) / (steps.length - 1)) * 100;

  const question = (title: string, sub?: string) => (
    <div className="mb-7">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay">
        Question {index + 1} of {steps.length - 1}
      </p>
      <h3 ref={headingRef} tabIndex={-1} className="mt-2 text-3xl focus:outline-none sm:text-4xl">
        {title}
      </h3>
      {sub && <p className="mt-2 text-muted">{sub}</p>}
    </div>
  );

  const skip = (from: StepId) => (
    <button type="button" onClick={() => next(from)} className="text-sm font-medium text-muted underline-offset-4 hover:text-forest hover:underline">
      Skip this question
    </button>
  );

  // Short recap of the answers, shown on the last step. Each one links back to its question.
  const recap: { label: string; value: string; step: StepId }[] = [
    { label: "Interested in", value: interest, step: "interest" as StepId },
    { label: "People", value: PEOPLE_OPTIONS.find((o) => o.value === people)?.label ?? "", step: "people" as StepId },
    { label: "When", value: dates, step: "when" as StepId },
    { label: "Experience", value: experience, step: "experience" as StepId },
  ].filter((r) => r.value && steps.includes(r.step));

  return (
    <form ref={formRef} action={action} onSubmit={onSubmit} noValidate className="scroll-mt-28 overflow-hidden rounded-3xl bg-white ring-1 ring-forest/10 shadow-xl shadow-forest/5">
      {/* Progress */}
      <div className="flex items-center gap-4 border-b border-forest/5 px-6 py-4 sm:px-10">
        <button
          type="button"
          onClick={back}
          disabled={index === 0}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-forest transition-colors hover:bg-stone disabled:invisible"
          aria-label="Previous question"
        >
          <ArrowRight className="size-4 rotate-180" />
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <div className="h-full rounded-full bg-gradient-to-r from-moss to-forest transition-[width] duration-500 ease-out" style={{ width: `${Math.max(6, progress)}%` }} />
        </div>
        <span className="w-10 shrink-0 text-right text-sm tabular-nums text-muted">{Math.round(progress)}%</span>
      </div>

      <div className="p-6 sm:p-10">
        <noscript>
          <p className="mb-6 rounded-xl bg-clay/10 p-4 text-clay-dark">
            This form needs JavaScript. You can reach us on WhatsApp ({site.phoneDisplay}) or by email ({site.email}) instead.
          </p>
        </noscript>

        <div key={step} className="motion-safe:animate-[step-in_.4s_ease-out]">
          {step === "interest" && (
            <>
              {question("What would you like to join?", "Pick one. You can change it later.")}
              <div className="grid gap-3">
                {GROUPS.filter((g) => g.key === "retreat" ? retreatOptions.length > 0 : options.some((o) => o.key === g.key)).map((g, i) => (
                  <Choice
                    key={g.key}
                    letter={letter(i)}
                    title={g.title}
                    hint={g.key === "retreat" && hasRetreatDates ? `${g.hint} · ${retreatOptions.length - 1} upcoming date${retreatOptions.length === 2 ? "" : "s"}` : g.hint}
                    selected={group === g.key}
                    onClick={() => {
                      setGroup(g.key);
                      setErrors((e) => ({ ...e, interest: undefined }));
                      // A retreat with dates on offer asks which one next; anything else is the answer itself.
                      const key = g.key === "retreat" ? (hasRetreatDates ? (groupOf(interestKey) === "retreat" ? interestKey : "") : "retreat") : g.key;
                      setInterestKey(key);
                      next("interest", g.key, key);
                    }}
                  />
                ))}
              </div>
              {errors.interest && <p className="mt-4 text-sm font-medium text-clay-dark">{errors.interest}</p>}
            </>
          )}

          {step === "retreat" && (
            <>
              {question("Which retreat dates suit you?")}
              <div className="grid gap-3 sm:grid-cols-2">
                {retreatOptions.map((o, i) => (
                  <Choice
                    key={o.key}
                    letter={letter(i)}
                    title={o.value.replace(/^Retreat:\s*/, "")}
                    hint={o.key.includes(":") ? "Retreat" : "Tell us what works for you"}
                    selected={interestKey === o.key}
                    onClick={() => {
                      setInterestKey(o.key);
                      next("retreat", "retreat", o.key);
                    }}
                  />
                ))}
              </div>
            </>
          )}

          {step === "people" && (
            <>
              {question("How many of you are coming?")}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PEOPLE_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={people === o.value}
                    onClick={() => {
                      setPeople(o.value);
                      next("people");
                    }}
                    className={`flex flex-col items-center justify-center rounded-2xl border px-4 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-md hover:shadow-forest/5 ${
                      people === o.value ? "border-forest bg-forest text-sand" : "border-forest/15 bg-white text-forest"
                    }`}
                  >
                    <span className="font-serif text-4xl leading-none">{o.value}</span>
                    <span className={`mt-1.5 text-sm ${people === o.value ? "text-sand/75" : "text-muted"}`}>{o.label}</span>
                  </button>
                ))}
              </div>
              <div className="mt-6">{skip("people")}</div>
            </>
          )}

          {step === "when" && (
            <>
              {question("When are you thinking of coming?")}
              <div className="grid gap-3 sm:grid-cols-2">
                {WHEN_OPTIONS.map((w, i) => (
                  <Choice
                    key={w}
                    letter={letter(i)}
                    title={w}
                    selected={dates === w}
                    onClick={() => {
                      setDates(w);
                      next("when");
                    }}
                  />
                ))}
              </div>
              <div className="mt-6 rounded-2xl bg-sand/60 p-5">
                <label htmlFor={id("dates")} className="text-sm font-medium text-forest">
                  Or type your dates
                </label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input
                    id={id("dates")}
                    maxLength={120}
                    placeholder="e.g. 3–6 February"
                    value={customDates}
                    onChange={(e) => setCustomDates(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (customDates.trim()) {
                          setDates(customDates.trim());
                          next("when");
                        }
                      }
                    }}
                    className={`${input} mt-0 flex-1 bg-white`}
                  />
                  <button
                    type="button"
                    disabled={!customDates.trim()}
                    onClick={() => {
                      setDates(customDates.trim());
                      next("when");
                    }}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-forest px-6 font-medium text-sand transition-colors hover:bg-forest-deep disabled:opacity-40"
                  >
                    Continue <ArrowRight />
                  </button>
                </div>
              </div>
              <div className="mt-6">{skip("when")}</div>
            </>
          )}

          {step === "experience" && (
            <>
              {question("How would you describe your yoga practice?", "Every level is welcome. This helps us suggest the right class.")}
              <div className="grid gap-3 sm:grid-cols-2">
                {EXPERIENCE_OPTIONS.map((o, i) => (
                  <Choice
                    key={o.value}
                    letter={letter(i)}
                    title={o.value}
                    hint={o.hint}
                    selected={experience === o.value}
                    onClick={() => {
                      setExperience(o.value);
                      next("experience");
                    }}
                  />
                ))}
              </div>
              <div className="mt-6">{skip("experience")}</div>
            </>
          )}

          {step === "details" && (
            <>
              <div className="mb-7">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay">Last step</p>
                <h3 ref={headingRef} tabIndex={-1} className="mt-2 text-3xl focus:outline-none sm:text-4xl">
                  Where can we reach you?
                </h3>
                <p className="mt-2 text-muted">We’ll reply on WhatsApp or by phone. {site.replyTime}</p>
              </div>

              {recap.length > 0 && (
                <ul className="mb-8 flex flex-wrap gap-2" aria-label="Your answers">
                  {recap.map((r) => (
                    <li key={r.label}>
                      <button
                        type="button"
                        onClick={() => go(r.step)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-stone/70 px-3.5 py-1.5 text-sm text-forest transition-colors hover:bg-stone"
                        aria-label={`${r.label}: ${r.value}. Change`}
                      >
                        <span className="text-muted">{r.label}:</span> {r.value}
                        <span aria-hidden className="ml-1 text-xs font-medium text-clay">Edit</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {state.status === "failed" && (
                <div ref={statusRef} tabIndex={-1} role="alert" className="mb-8 rounded-xl bg-clay/10 p-5 text-clay-dark focus:outline-none">
                  <p className="font-medium">{state.reason}</p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <a href={waLink(inquirySummary(state.values))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-medium text-white hover:bg-whatsapp-dark">
                      <WhatsAppIcon className="size-4" /> Send on WhatsApp
                    </a>
                    <a
                      href={`mailto:${site.email}?subject=${encodeURIComponent(`Inquiry: ${state.values.interest ?? ""}`)}&body=${encodeURIComponent(inquirySummary(state.values))}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-clay/30 px-5 text-sm font-medium hover:bg-clay/10"
                    >
                      Send by email
                    </a>
                  </div>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id={id("name")} label="Your name" error={errors.name}>
                  <input id={id("name")} name="name" required autoComplete="name" maxLength={100} value={details.name} onChange={(e) => setDetail("name", e.target.value)} onBlur={() => checkField("name")} className={input} {...a11y("name")} />
                </Field>
                <Field id={id("phone")} label="Phone / WhatsApp" error={errors.phone} hint="With country code, e.g. +44 7700 900123">
                  <input id={id("phone")} name="phone" type="tel" required autoComplete="tel" inputMode="tel" maxLength={40} value={details.phone} onChange={(e) => setDetail("phone", e.target.value)} onBlur={() => details.phone && checkField("phone")} className={input} {...a11y("phone", true)} />
                </Field>
                <div className="sm:col-span-2">
                  <Field id={id("email")} label="Email" optional error={errors.email}>
                    <input id={id("email")} name="email" type="email" autoComplete="email" inputMode="email" maxLength={200} value={details.email} onChange={(e) => setDetail("email", e.target.value)} onBlur={() => checkField("email")} className={input} {...a11y("email")} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field id={id("message")} label="Anything else?" optional error={errors.message}>
                    <textarea id={id("message")} name="message" rows={3} maxLength={MAX_MESSAGE} value={details.message} placeholder="Questions, injuries we should know about, special requests…" onChange={(e) => setDetail("message", e.target.value)} className={`${input} resize-y`} {...a11y("message")} />
                  </Field>
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xs text-sm text-muted">
                  We use your details only to reply to you. See our{" "}
                  <Link href="/privacy" className="text-clay underline underline-offset-4">
                    privacy policy
                  </Link>
                  .
                </p>
                <button type="submit" disabled={pending} className="inline-flex min-h-13 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-clay px-8 font-medium text-white shadow-lg shadow-clay/20 transition-all hover:-translate-y-0.5 hover:bg-clay-dark disabled:translate-y-0 disabled:opacity-60">
                  {pending ? "Sending…" : (
                    <>
                      Send inquiry <ArrowRight />
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Spam protection: humans never see or fill these. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={id("website")}>Leave this empty</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="started_at" value={startedAt} />
      <p className="sr-only" aria-live="polite">
        {pending ? "Sending your message" : ""}
      </p>
    </form>
  );
}
