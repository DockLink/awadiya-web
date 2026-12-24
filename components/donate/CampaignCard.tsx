import Image from "next/image";
import { placeholderFor } from "@/lib/cms/ella-types";
import { campaignProgress, type Campaign, type GivingOptions } from "@/lib/cms/donate-types";
import { formatLkr } from "@/lib/format";
import { Check, MapPin } from "@/components/ui/Icons";
import { DonateButton } from "@/components/donate/DonateButton";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** Accessible progress bar: the numbers are also written out next to it. */
export function ProgressBar({ percent, label, tone = "clay" }: { percent: number; label: string; tone?: "clay" | "moss" }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-2.5 overflow-hidden rounded-full bg-forest/10"
    >
      <div className={`h-full rounded-full ${tone === "moss" ? "bg-moss" : "bg-clay"}`} style={{ width: `${Math.max(percent, percent > 0 ? 2 : 0)}%` }} />
    </div>
  );
}

export function CampaignCard({
  campaign: c,
  giving,
  onlinePay = false,
  priority = false,
}: {
  campaign: Campaign;
  giving: GivingOptions;
  /** Offer card payments (OnePay is set up). */
  onlinePay?: boolean;
  priority?: boolean;
}) {
  const { remaining, percent, funded } = campaignProgress(c);
  const completed = c.status === "completed";
  const upcoming = c.status === "upcoming";

  return (
    <li className="reveal flex">
      <article
        aria-labelledby={`campaign-${c.slug}`}
        className="flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(47_62_44/0.18)] ring-1 ring-forest/5"
      >
        <div className="relative aspect-[4/3]">
          <Image
            src={c.image}
            alt={c.imageAlt}
            fill
            placeholder={placeholderFor(c.image)}
            preload={priority}
            sizes="(min-width: 1024px) 34rem, (min-width: 640px) 50vw, 100vw"
            className={`object-cover ${completed ? "saturate-[0.85]" : ""}`}
            style={{ objectPosition: c.imagePosition ?? "50% 50%" }}
          />
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
            {c.category && <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-ink shadow-sm">{c.category}</span>}
            {upcoming && c.startDate && <span className="rounded-full bg-forest px-3 py-1 text-xs font-medium text-sand shadow-sm">Starts {formatDate(c.startDate)}</span>}
            {(completed || funded) && !upcoming && (
              <span className="inline-flex items-center gap-1 rounded-full bg-moss px-3 py-1 text-xs font-medium text-white shadow-sm">
                <Check className="size-3.5" /> {completed ? "Completed" : "Goal reached"}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          {c.location && (
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-muted">
              <MapPin className="size-3.5" /> {c.location}
            </p>
          )}
          <h3 id={`campaign-${c.slug}`} className="mt-2 text-3xl leading-tight">
            {c.title}
          </h3>
          <p className="mt-3 leading-relaxed text-ink/80">{completed && c.outcome ? c.outcome : c.summary}</p>

          {!upcoming && c.impact && c.impact.length > 0 && !completed && (
            <ul className="mt-4 space-y-1.5 text-sm text-ink/75">
              {c.impact.map((i) => (
                <li key={i.amountLkr} className="flex gap-2">
                  <span className="shrink-0 font-semibold text-forest">{formatLkr(i.amountLkr)}</span>
                  <span>→ {i.label}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-auto pt-6">
            {upcoming ? (
              <p className="rounded-xl bg-stone/60 p-4 text-sm text-ink/80">
                Goal <strong className="font-semibold text-forest">{formatLkr(c.goalLkr)}</strong>. Donations open when the campaign starts.
              </p>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <p>
                    <span className="font-serif text-3xl text-forest">{formatLkr(c.raisedLkr)}</span>
                    <span className="ml-1.5 text-sm text-muted">of {c.goalLkr.toLocaleString("en-US")}</span>
                  </p>
                  <p className="text-sm font-semibold text-forest">{percent}%</p>
                </div>
                <div className="mt-3">
                  <ProgressBar percent={percent} tone={funded || completed ? "moss" : "clay"} label={`${c.title}: ${percent}% of the goal raised`} />
                </div>
                <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted">
                  <span>
                    {funded ? (
                      "Goal reached, thank you!"
                    ) : (
                      <>
                        <strong className="font-semibold text-clay">{formatLkr(remaining)}</strong> still needed
                      </>
                    )}
                  </span>
                  <span>
                    {c.donors} {c.donors === 1 ? "donor" : "donors"}
                    {c.endDate && !completed && ` · until ${formatDate(c.endDate)}`}
                  </span>
                </div>
              </>
            )}

            {c.status === "active" && (
              <DonateButton campaign={c.title} campaignId={c.id} onlinePay={onlinePay} giving={giving} remaining={remaining} impact={c.impact} label={funded ? "Give a little more" : "Donate"} className="mt-5 w-full" />
            )}
          </div>
        </div>
      </article>
    </li>
  );
}
