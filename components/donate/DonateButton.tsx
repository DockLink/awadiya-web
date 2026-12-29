"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { startDonation } from "@/app/donate/actions";
import { formatLkr } from "@/lib/format";
import { MAX_ONLINE_GIFT_LKR, validateDonor, type DonorField } from "@/lib/donation";
import { waLink } from "@/lib/whatsapp";
import type { GivingOptions } from "@/lib/cms/donate-types";
import { Check, Close, WhatsAppIcon } from "@/components/ui/Icons";

/** Offer a one-tap "complete the goal" amount when this little is left. */
const COMPLETE_GOAL_MAX = 100_000;

type Props = {
  campaign: string;
  campaignId: string;
  /** Card payments with OnePay are set up (ONEPAY_* keys on the server). */
  onlinePay?: boolean;
  /** Bank details, preset amounts and the smallest gift, from the CMS. */
  giving: GivingOptions;
  remaining: number;
  impact?: { amountLkr: number; label: string }[];
  label?: string;
  className?: string;
};

/** Short reference the donor quotes with a bank transfer, e.g. "AV-D-7K3Q9". */
function makeReference() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `AV-D-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

/**
 * "Donate" button that opens a dialog: choose an amount, then give by card (OnePay, when
 * `onlinePay` is on), by bank transfer or arrange it on WhatsApp. Card gifts are added to the
 * campaign total once OnePay confirms them; the team records the others in the CMS (/admin/donate).
 */
export function DonateButton({ campaign, campaignId, onlinePay = false, giving, remaining, impact = [], label = "Donate", className = "" }: Props) {
  const presets = giving.presets;
  const minLkr = giving.minLkr;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const [amount, setAmount] = useState<number>(presets[1] ?? presets[0] ?? Math.max(minLkr, 1_000));
  const [custom, setCustom] = useState("");
  const [reference, setReference] = useState("");
  const [step, setStep] = useState<"amount" | "bank" | "card">("amount");
  const [donor, setDonor] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Partial<Record<DonorField, string>>>({});
  const [failure, setFailure] = useState("");
  const [redirect, setRedirect] = useState<{ url: string; reference: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const bank = giving.bank;
  const hasBank = Boolean(bank.accountNumber);
  const completeGoal = remaining > 0 && remaining <= COMPLETE_GOAL_MAX && !presets.includes(remaining) ? remaining : null;
  const valid = Number.isFinite(amount) && amount >= minLkr;
  const gift = [...impact].sort((a, b) => b.amountLkr - a.amountLkr).find((i) => amount >= i.amountLkr);

  const open = () => {
    setReference(makeReference());
    setStep("amount");
    setErrors({});
    setFailure("");
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  const pick = (n: number) => {
    setAmount(n);
    setCustom("");
  };

  const setField = (k: keyof typeof donor) => (e: { target: { value: string } }) => {
    setDonor((d) => ({ ...d, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const payByCard = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateDonor(donor);
    setErrors(errs);
    setFailure("");
    if (Object.keys(errs).length) return;
    startTransition(async () => {
      const res = await startDonation({ campaignId, amountLkr: amount, ...donor });
      if (res.status === "pay") {
        setRedirect({ url: res.url, reference: res.reference });
        window.location.assign(res.url);
      } else if (res.status === "invalid") {
        setErrors(res.errors);
        if (res.errors.amount) setFailure(res.errors.amount);
      } else if (res.status === "failed") {
        setFailure(res.reason);
      }
    });
  };

  const cardInput =
    "mt-1.5 block w-full rounded-xl border border-forest/20 bg-white px-4 py-3 text-base text-ink transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 aria-[invalid=true]:border-clay";

  const waMessage = `Hi Avadiya, I'd like to donate ${formatLkr(amount)} to "${campaign}". My reference is ${reference}.`;
  const slipMessage = `Hi Avadiya, I've sent ${formatLkr(amount)} for "${campaign}" by bank transfer. Reference ${reference}. Here is my slip:`;

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-clay px-6 text-[0.95rem] font-medium text-white transition-colors duration-200 hover:bg-clay-dark ${className}`}
      >
        {label}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${uid}-title`}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100svh-2rem)] overflow-y-auto rounded-3xl bg-sand p-0 text-ink shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">Donate</p>
              <h2 id={`${uid}-title`} className="mt-1 text-3xl leading-tight">
                {campaign}
              </h2>
              {remaining > 0 && <p className="mt-1 text-sm text-muted">{formatLkr(remaining)} still needed</p>}
            </div>
            <button type="button" onClick={close} aria-label="Close" className="-mr-2 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-forest hover:bg-forest/5">
              <Close className="size-5" />
            </button>
          </div>

          {step === "amount" ? (
            <>
              <fieldset className="mt-6">
                <legend className="text-sm font-medium text-forest">Choose an amount</legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {presets.map((n) => {
                    const on = custom === "" && amount === n;
                    return (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={on}
                        onClick={() => pick(n)}
                        className={`min-h-12 rounded-xl border text-sm font-medium transition-colors ${
                          on ? "border-forest bg-forest text-sand" : "border-forest/20 bg-white text-forest hover:border-forest/50"
                        }`}
                      >
                        {n.toLocaleString("en-US")}
                      </button>
                    );
                  })}
                </div>
                {completeGoal && (
                  <button
                    type="button"
                    aria-pressed={custom === "" && amount === completeGoal}
                    onClick={() => pick(completeGoal)}
                    className={`mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors ${
                      custom === "" && amount === completeGoal
                        ? "border-clay bg-clay text-white"
                        : "border-clay/40 bg-white text-clay hover:border-clay"
                    }`}
                  >
                    Complete the goal · {formatLkr(completeGoal)}
                  </button>
                )}
                <label className="mt-3 block">
                  <span className="sr-only">Other amount in LKR</span>
                  <div className="flex min-h-12 items-center rounded-xl border border-forest/20 bg-white px-4 focus-within:border-forest">
                    <span className="text-sm text-muted">LKR</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={minLkr}
                      step={100}
                      placeholder="Other amount"
                      value={custom}
                      onChange={(e) => {
                        setCustom(e.target.value);
                        setAmount(Math.floor(Number(e.target.value)));
                      }}
                      // A scroll wheel over a focused number box would change the amount: scroll the page instead.
                      onWheel={(e) => e.currentTarget.blur()}
                      className="w-full bg-transparent px-3 py-3 text-base outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                </label>
                <p className="mt-3 min-h-6 text-sm text-moss" aria-live="polite">
                  {valid ? (gift ? `${formatLkr(amount)} gives ${gift.label}.` : "") : `The smallest gift is ${formatLkr(minLkr)}.`}
                </p>
              </fieldset>

              <div className="mt-4 grid gap-3">
                {onlinePay && (
                  <button
                    type="button"
                    disabled={!valid || amount > MAX_ONLINE_GIFT_LKR}
                    onClick={() => (setFailure(""), setStep("card"))}
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 font-medium text-white transition-colors hover:bg-clay-dark disabled:opacity-50"
                  >
                    Give {valid ? formatLkr(amount) : ""} by card
                  </button>
                )}
                <button
                  type="button"
                  disabled={!valid}
                  onClick={() => setStep("bank")}
                  className={
                    onlinePay
                      ? "inline-flex min-h-12 items-center justify-center rounded-full border border-forest/25 px-6 font-medium text-forest transition-colors hover:bg-forest hover:text-sand disabled:opacity-50"
                      : "inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 font-medium text-white transition-colors hover:bg-clay-dark disabled:opacity-50"
                  }
                >
                  Give {valid ? formatLkr(amount) : ""} by bank transfer
                </button>
                <a
                  href={valid ? waLink(waMessage) : undefined}
                  aria-disabled={!valid}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-forest/25 px-6 font-medium text-forest transition-colors hover:bg-forest hover:text-sand aria-disabled:pointer-events-none aria-disabled:opacity-50"
                >
                  <WhatsAppIcon /> Arrange it on WhatsApp
                </a>
              </div>
            </>
          ) : step === "card" ? (
            redirect ? (
              <div role="status" className="mt-6 rounded-2xl bg-white p-6 text-center">
                <p className="font-serif text-2xl text-forest">Taking you to secure payment…</p>
                <p className="mt-2 text-sm text-muted">
                  Your reference is <span className="font-semibold tracking-wider text-forest">{redirect.reference}</span>. If nothing happens,{" "}
                  <a href={redirect.url} className="font-medium text-clay underline-offset-4 hover:underline">
                    continue to OnePay
                  </a>
                  .
                </p>
              </div>
            ) : (
              <form onSubmit={payByCard} noValidate className="mt-6">
                <p className="text-lg">
                  Give <strong className="font-semibold text-forest">{formatLkr(amount)}</strong> by card, securely with OnePay.
                </p>
                <div className="mt-5 grid gap-4">
                  {(
                    [
                      ["name", "Your name", "text", "name"],
                      ["email", "Email (your receipt goes here)", "email", "email"],
                      ["phone", "Phone or WhatsApp, with country code", "tel", "tel"],
                    ] as const
                  ).map(([k, text, type, auto]) => (
                    <label key={k} className="block text-sm font-medium text-forest">
                      {text}
                      <input
                        type={type}
                        autoComplete={auto}
                        value={donor[k]}
                        onChange={setField(k)}
                        aria-invalid={Boolean(errors[k])}
                        aria-describedby={errors[k] ? `${uid}-${k}-error` : undefined}
                        className={cardInput}
                      />
                      {errors[k] && (
                        <span id={`${uid}-${k}-error`} className="mt-1 block text-sm font-medium text-clay-dark">
                          {errors[k]}
                        </span>
                      )}
                    </label>
                  ))}
                </div>
                {failure && (
                  <p role="alert" className="mt-4 rounded-xl border border-clay/30 bg-clay/5 p-4 text-sm font-medium text-clay-dark">
                    {failure}
                  </p>
                )}
                <ul className="mt-5 space-y-2 text-sm text-ink/80">
                  <li className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-moss" /> Card payment on OnePay&rsquo;s secure page. We never see your card details.
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-moss" /> Your gift is added to the campaign total once it goes through.
                  </li>
                </ul>
                <div className="mt-6 grid gap-3">
                  <button
                    type="submit"
                    disabled={pending}
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 font-medium text-white transition-colors hover:bg-clay-dark disabled:opacity-60"
                  >
                    {pending ? "Starting payment…" : `Pay ${formatLkr(amount)}`}
                  </button>
                  <button type="button" onClick={() => setStep("amount")} className="min-h-11 text-sm font-medium text-forest underline underline-offset-4">
                    Change amount
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="mt-6">
              <p className="text-lg">
                Please transfer <strong className="font-semibold text-forest">{formatLkr(amount)}</strong> and use this reference:
              </p>
              <p className="mt-3 rounded-xl border border-dashed border-clay/50 bg-white py-3 text-center font-mono text-2xl tracking-widest text-clay">{reference}</p>

              {hasBank ? (
                <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-2xl bg-white p-5 text-sm">
                  <dt className="text-muted">Account name</dt>
                  <dd className="font-medium">{bank.accountName}</dd>
                  <dt className="text-muted">Bank</dt>
                  <dd className="font-medium">{bank.bank}</dd>
                  {bank.branch && (
                    <>
                      <dt className="text-muted">Branch</dt>
                      <dd className="font-medium">{bank.branch}</dd>
                    </>
                  )}
                  <dt className="text-muted">Account no.</dt>
                  <dd className="font-mono font-medium">{bank.accountNumber}</dd>
                </dl>
              ) : (
                <p className="mt-5 rounded-2xl bg-white p-5 text-sm leading-relaxed text-muted">
                  Message us on WhatsApp and we&rsquo;ll send our bank details straight away.
                </p>
              )}

              {giving.bankNote && hasBank && <p className="mt-3 text-sm text-muted">{giving.bankNote}</p>}

              <ol className="mt-5 space-y-2 text-sm text-ink/80">
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-moss" /> Send the slip on WhatsApp with your reference.
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-moss" /> We confirm it and add it to the campaign total.
                </li>
              </ol>

              <div className="mt-6 grid gap-3">
                <a
                  href={waLink(hasBank ? slipMessage : waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-medium text-white transition-colors hover:bg-whatsapp-dark"
                >
                  <WhatsAppIcon /> {hasBank ? "Send the slip on WhatsApp" : "Get bank details on WhatsApp"}
                </a>
                <button type="button" onClick={() => setStep("amount")} className="min-h-11 text-sm font-medium text-forest underline underline-offset-4">
                  Change amount
                </button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
