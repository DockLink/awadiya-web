import Link from "next/link";
import { CAMPAIGN_STATUSES, CAMPAIGN_STATUS_LABEL, GIFT_METHOD_LABEL } from "@/lib/cms/donate-types";
import { formatDay } from "@/lib/booking";
import { formatLkr } from "@/lib/format";
import { href, type Params } from "@/components/admin/dashboard/params";
import { Empty, LoadError, Tile, Tiles, plural, type Db } from "@/components/admin/dashboard/shared";

export type GiftRow = {
  id: string;
  campaign_id: string;
  amount_lkr: number;
  donors: number;
  received_on: string;
  donor_name: string;
  method: string;
  reference: string;
  confirmed: boolean;
  note: string;
};
type CampaignRow = { id: string; title: string; status: (typeof CAMPAIGN_STATUSES)[number]; goal_lkr: number; published: boolean };

const section = "donations" as const;
const RECORD = "/admin/donate?tab=gifts";
const SHOWN = 200;

/** Same sums as the public page (campaign_totals): only confirmed gifts count as raised. */
function sum(gifts: GiftRow[]) {
  const ok = gifts.filter((g) => g.confirmed);
  const add = (rows: GiftRow[], k: "amount_lkr" | "donors") => rows.reduce((n, g) => n + g[k], 0);
  return { raised: add(ok, "amount_lkr"), donors: add(ok, "donors"), waiting: add(gifts, "amount_lkr") - add(ok, "amount_lkr") };
}

/** Gifts per campaign, grouped like the Donate page. Gifts are recorded and edited in /admin/donate. */
export async function Donations({ db, p, today, gifts }: { db: Db; p: Params; today: string; gifts: GiftRow[] }) {
  const { data, error } = await db.from("donation_campaigns").select("id, title, status, goal_lkr, published").order("sort");
  if (error) return <LoadError what="the campaigns" />;
  const campaigns = (data ?? []) as CampaignRow[];
  const titleOf = new Map(campaigns.map((c) => [c.id, c.title]));
  const total = sum(gifts);
  const month = sum(gifts.filter((g) => g.received_on.slice(0, 7) === today.slice(0, 7)));
  const chosen = titleOf.has(p.campaign) ? p.campaign : "";
  const shown = gifts.filter((g) => (!chosen || g.campaign_id === chosen) && (!p.waiting || !g.confirmed));

  return (
    <div className="space-y-8">
      <Tiles>
        <Tile label="Received in all" value={formatLkr(total.raised)} href={href({ section })} />
        <Tile label="Received this month" value={formatLkr(month.raised)} href={href({ section })} />
        <Tile label="Donors" value={total.donors} href={href({ section })} />
        <Tile label="Waiting to be confirmed" value={formatLkr(total.waiting)} href={href({ section, waiting: true })} accent={total.waiting > 0} />
      </Tiles>

      {campaigns.length === 0 && <Empty>No campaigns yet. Add one in Donate.</Empty>}
      {CAMPAIGN_STATUSES.map((status) => {
        const list = campaigns.filter((c) => c.status === status);
        if (!list.length) return null;
        return (
          <section key={status}>
            <h2 className="text-2xl">{CAMPAIGN_STATUS_LABEL[status]}</h2>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {list.map((c) => {
                const t = sum(gifts.filter((g) => g.campaign_id === c.id));
                const percent = c.goal_lkr > 0 ? Math.round((t.raised / c.goal_lkr) * 100) : 0;
                return (
                  <li key={c.id} className="rounded-2xl bg-white p-5 ring-1 ring-forest/10">
                    <h3 className="font-sans font-medium text-forest">
                      {c.title}
                      {!c.published && <span className="ml-2 rounded-full bg-stone px-2 py-0.5 text-xs font-normal text-muted">Hidden</span>}
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      <strong className="text-lg text-forest">{formatLkr(t.raised)}</strong> of {formatLkr(c.goal_lkr)} ({percent}%)
                    </p>
                    <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-stone">
                      <div className="h-full rounded-full bg-moss" style={{ width: `${Math.min(percent, 100)}%` }} />
                    </div>
                    <p className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-muted">
                      <span>
                        {plural(t.donors, "donor")}
                        {t.waiting > 0 && ` · ${formatLkr(t.waiting)} not confirmed`}
                      </span>
                      <Link href={`${href({ section, campaign: c.id })}#gifts`} className="text-forest hover:underline">
                        See gifts →
                      </Link>
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section id="gifts" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl">
              {p.waiting ? "Gifts to confirm" : "Gifts"}
              {chosen && `: ${titleOf.get(chosen)}`}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {plural(shown.length, "gift")}, newest first{shown.length > SHOWN ? ` (the first ${SHOWN} are shown)` : ""}.
              {(chosen || p.waiting) && (
                <>
                  {" "}
                  <Link href={`${href({ section })}#gifts`} className="text-forest underline">
                    Show all gifts
                  </Link>
                </>
              )}
            </p>
          </div>
          <Link href={RECORD} className="inline-flex min-h-10 items-center rounded-full bg-forest px-4 text-sm font-medium text-sand hover:bg-forest-deep">
            Record or confirm a gift
          </Link>
        </div>
        {shown.length === 0 ? (
          <Empty>{gifts.length ? "No gifts match." : "No gifts recorded yet. Gifts made by bank transfer or WhatsApp show here once you record them."}</Empty>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-forest/10">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Received</th>
                  <th className="px-4 py-3 font-medium">Donor</th>
                  <th className="px-4 py-3 font-medium">Campaign</th>
                  <th className="px-4 py-3 font-medium">How</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10 align-top">
                {shown.slice(0, SHOWN).map((g) => (
                  <tr key={g.id}>
                    <td className="whitespace-nowrap px-4 py-2.5">{formatDay(g.received_on, { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-ink">{g.donor_name || "No name given"}</span>
                      {g.donors !== 1 && <span className="text-muted"> · {plural(g.donors, "donor")}</span>}
                      {g.note && <span className="block whitespace-pre-line text-xs italic text-muted">Note: {g.note}</span>}
                    </td>
                    <td className="px-4 py-2.5 text-muted">{titleOf.get(g.campaign_id) ?? "–"}</td>
                    <td className="px-4 py-2.5 text-muted">
                      {GIFT_METHOD_LABEL[g.method] ?? g.method}
                      {g.reference && <span className="block text-xs">{g.reference}</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right font-medium tabular-nums text-forest">{formatLkr(g.amount_lkr)}</td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${g.confirmed ? "bg-forest/10 text-forest" : "bg-clay/15 text-clay-dark"}`}>
                        {g.confirmed ? "Confirmed" : "Not confirmed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
