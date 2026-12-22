"use client";

import { useState, type ReactNode } from "react";
import { saveSettings } from "@/app/admin/actions";
import { DONATE_SECTION_KEYS, type DonateSectionKey } from "@/lib/cms/donate-types";
import { formatLkr } from "@/lib/format";
import { RecordList, type Row } from "@/components/admin/RecordList";
import { SingleForm } from "@/components/admin/SingleForm";
import { SectionForm, SectionsEditor, type SectionInfo } from "@/components/admin/SectionsEditor";
import { inputCls, type Field, type Values } from "@/components/admin/fields";

export type DonateAdminData = {
  settings: Values | null;
  sections: Values[];
  /** impacts already turned into lines ("1,000 = …") for the form. */
  campaigns: Row[];
  donations: Row[];
  lists: Row[];
  faqs: Row[];
  today: string;
};

const TABS = [
  { id: "campaigns", label: "Campaigns" },
  { id: "gifts", label: "Gifts" },
  { id: "giving", label: "Bank & amounts" },
  { id: "promises", label: "Promises" },
  { id: "help", label: "Other ways to help" },
  { id: "faq", label: "FAQ" },
  { id: "text", label: "Page text & Google" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const published: Field = { name: "published", label: "Show on the site", type: "checkbox" };

const STATUS_LABEL: Record<string, string> = { active: "Open for gifts", upcoming: "Starting soon", completed: "Completed" };
const METHOD_LABEL: Record<string, string> = { bank: "Bank transfer", cash: "Cash", whatsapp: "Arranged on WhatsApp", online: "Online payment", other: "Other" };

const SECTION_INFO: Record<DonateSectionKey, SectionInfo> = {
  hero: { label: "Top of the page", image: true, message: "WhatsApp message for “Ask us anything”", alwaysShown: true },
  promises: { label: "Promises strip", titleOnly: true, hint: "The heading is read by screen readers only. The promises are in the Promises tab." },
  campaigns: { label: "Open campaigns", message: "Text shown when no campaign is open", alwaysShown: true },
  upcoming: { label: "Starting soon", hint: "Only shown when a campaign is set to “Starting soon”." },
  completed: { label: "Completed campaigns", hint: "Only shown when a campaign is set to “Completed”." },
  help: { label: "Other ways to help", image: true },
  faq: { label: "FAQ" },
  band: { label: "Closing band", message: "WhatsApp message", alwaysShown: true, titleOnly: true },
};

/** Confirmed gifts added up per campaign: the same totals the public page shows. */
function totalsByCampaign(donations: Row[]) {
  const totals = new Map<string, { raised: number; donors: number; pending: number }>();
  for (const d of donations) {
    const t = totals.get(String(d.campaign_id)) ?? { raised: 0, donors: 0, pending: 0 };
    if (d.confirmed) {
      t.raised += Number(d.amount_lkr);
      t.donors += Number(d.donors);
    } else t.pending += Number(d.amount_lkr);
    totals.set(String(d.campaign_id), t);
  }
  return totals;
}

export function DonateAdmin({ data }: { data: DonateAdminData }) {
  const [tab, setTab] = useState<Tab>("campaigns");
  const [campaignFilter, setCampaignFilter] = useState("");
  const totals = totalsByCampaign(data.donations);
  const campaignOptions = data.campaigns.map((c) => ({ value: c.id, label: `${c.title}${c.published ? "" : " (hidden)"}` }));
  const campaignOf = (id: unknown) => data.campaigns.find((c) => c.id === id);
  const list = (key: string) => data.lists.filter((l) => l.list_key === key);
  const section = (key: DonateSectionKey) => data.sections.find((s) => s.key === key) ?? {};
  const st = data.settings ?? {};
  const settings = (keys: string[], lists: string[] = []) => Object.fromEntries(keys.map((k) => [k, st[k] ?? (lists.includes(k) ? [] : "")])) as Values;
  const saveDonateSettings = (v: Values) => saveSettings("donate", v);

  const listEditor = (listKey: string, add: string) => (
    <RecordList
      table="list_items"
      rows={list(listKey)}
      fixed={{ page: "donate", list_key: listKey }}
      addLabel={add}
      blank={{ title: "", text: "", published: true }}
      fields={[
        { name: "title", label: "Title", type: "text", wide: true },
        { name: "text", label: "Text", type: "textarea", rows: 2 },
        published,
      ]}
      summary={(r) => ({ title: String(r.title), detail: String(r.text) })}
    />
  );

  const gifts = campaignFilter ? data.donations.filter((d) => d.campaign_id === campaignFilter) : data.donations;
  const defaultCampaign = campaignFilter || String(data.campaigns.find((c) => c.status === "active")?.id ?? data.campaigns[0]?.id ?? "");

  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Donate sections" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? "page" : undefined}
            className="min-h-10 shrink-0 rounded-full px-4 text-left text-sm font-medium text-forest hover:bg-white aria-[current=page]:bg-forest aria-[current=page]:text-sand lg:rounded-xl"
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="min-w-0">
        {tab === "campaigns" && (
          <Panel
            title="Campaigns"
            intro="Raised amounts and donor counts aren’t typed in: they add up from the confirmed gifts in the Gifts tab. A campaign with gifts can’t be deleted; hide it instead."
          >
            <RecordList
              table="donation_campaigns"
              rows={data.campaigns}
              addLabel="Add a campaign"
              emptyText="No campaigns yet."
              deleteWarning="The campaign is removed from the site. Campaigns with recorded gifts can’t be deleted."
              blank={{
                slug: "",
                title: "",
                category: "",
                summary: "",
                image_url: "",
                image_alt: "",
                image_position: "",
                goal_lkr: "",
                status: "active",
                start_date: "",
                end_date: "",
                location: "Avadiya, Maligawila",
                impacts: [],
                outcome: "",
                published: true,
              }}
              fields={[
                { name: "title", label: "Title", type: "text", placeholder: "e.g. Plant 200 native trees" },
                { name: "slug", label: "Short id", type: "text", placeholder: "e.g. tree-planting-2027", help: "Lowercase and dashes." },
                { name: "status", label: "Status", type: "select", options: Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })), help: "Only open campaigns show the Donate button." },
                { name: "category", label: "Tag on the photo", type: "text", placeholder: "Relief, Trees, Dana, Community…" },
                { name: "goal_lkr", label: "Goal (LKR)", type: "number", min: 1 },
                { name: "location", label: "Location", type: "text" },
                { name: "start_date", label: "Starts", type: "date", help: "Optional. Shown on “Starting soon” campaigns." },
                { name: "end_date", label: "Ends", type: "date", help: "Optional. Shown as “until …”." },
                { name: "summary", label: "Summary", type: "textarea", rows: 3 },
                {
                  name: "impacts",
                  label: "What a gift does",
                  type: "lines",
                  rows: 4,
                  help: "One per line, e.g. 1,000 = one native sapling and a year of care. Shown on open campaigns and in the Donate window.",
                },
                { name: "outcome", label: "Outcome (completed campaigns)", type: "textarea", rows: 3, help: "What the money did. Replaces the summary once completed." },
                { name: "image_url", label: "Photo", type: "image", folder: "donate/campaigns" },
                { name: "image_alt", label: "Photo description", type: "text" },
                { name: "image_position", label: "Photo focus", type: "text", help: "Where to keep in view when cropped, e.g. 50% 40%." },
                published,
              ]}
              summary={(r) => {
                const t = totals.get(r.id) ?? { raised: 0, donors: 0, pending: 0 };
                const goal = Number(r.goal_lkr);
                const percent = goal > 0 ? Math.round((t.raised / goal) * 100) : 0;
                return {
                  title: String(r.title),
                  detail: [
                    STATUS_LABEL[String(r.status)],
                    `${formatLkr(t.raised)} of ${formatLkr(goal)} (${percent}%)`,
                    `${t.donors} ${t.donors === 1 ? "donor" : "donors"}`,
                    t.pending ? `${formatLkr(t.pending)} waiting to be confirmed` : null,
                    r.end_date && r.status !== "completed" && String(r.end_date) < data.today ? "End date has passed" : null,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                  thumb: String(r.image_url || ""),
                };
              }}
            />
          </Panel>
        )}

        {tab === "gifts" && (
          <Panel
            title="Gifts"
            intro="Record each gift when it arrives. Confirmed gifts are added to the campaign’s raised amount and donor count on the site straight away. Donor names and notes are private: only admins see them."
          >
            {campaignOptions.length === 0 ? (
              <p className="text-muted">Add a campaign first.</p>
            ) : (
              <>
                <div className="mb-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-forest/10">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase tracking-[0.12em] text-muted">
                      <tr>
                        <th className="px-4 py-3 font-medium">Campaign</th>
                        <th className="px-4 py-3 text-right font-medium">Raised</th>
                        <th className="px-4 py-3 text-right font-medium">Goal</th>
                        <th className="px-4 py-3 text-right font-medium">Donors</th>
                        <th className="px-4 py-3 text-right font-medium">Not confirmed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-forest/10">
                      {data.campaigns.map((c) => {
                        const t = totals.get(c.id) ?? { raised: 0, donors: 0, pending: 0 };
                        return (
                          <tr key={c.id}>
                            <td className="px-4 py-2.5 font-medium text-forest">{String(c.title)}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{formatLkr(t.raised)}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-muted">{formatLkr(Number(c.goal_lkr))}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{t.donors}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-muted">{t.pending ? formatLkr(t.pending) : "–"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <label className="mb-5 block max-w-sm text-sm font-medium text-forest">
                  Show gifts for
                  <select value={campaignFilter} onChange={(e) => setCampaignFilter(e.target.value)} className={inputCls}>
                    <option value="">All campaigns</option>
                    {campaignOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>

                <RecordList
                  key={campaignFilter}
                  table="donations"
                  sortable={false}
                  rows={gifts}
                  addLabel="Record a gift"
                  emptyText="No gifts recorded yet."
                  deleteWarning="The amount is taken off the campaign total."
                  blank={{ campaign_id: defaultCampaign, amount_lkr: "", donors: 1, received_on: data.today, donor_name: "", method: "bank", reference: "", confirmed: true, note: "" }}
                  fields={[
                    { name: "campaign_id", label: "Campaign", type: "select", options: campaignOptions },
                    { name: "amount_lkr", label: "Amount (LKR)", type: "number", min: 1 },
                    { name: "received_on", label: "Received on", type: "date" },
                    { name: "method", label: "How it was given", type: "select", options: Object.entries(METHOD_LABEL).map(([value, label]) => ({ value, label })) },
                    { name: "donor_name", label: "Donor (private)", type: "text", placeholder: "Optional" },
                    { name: "reference", label: "Reference", type: "text", placeholder: "e.g. AV-D-7K3Q9" },
                    { name: "donors", label: "Number of donors", type: "number", min: 0, help: "Usually 1. More for a collection box, 0 to add money without a donor." },
                    { name: "confirmed", label: "Confirmed: count it towards the total", type: "checkbox", help: "Untick while you wait for the money to arrive." },
                    { name: "note", label: "Private note", type: "textarea", rows: 2 },
                  ]}
                  summary={(r) => ({
                    title: `${formatLkr(Number(r.amount_lkr))} · ${campaignOf(r.campaign_id)?.title ?? "?"}`,
                    detail: [
                      r.confirmed ? null : "Not confirmed yet",
                      String(r.received_on),
                      r.donor_name || null,
                      METHOD_LABEL[String(r.method)],
                      r.reference || null,
                      Number(r.donors) !== 1 ? `${r.donors} donors` : null,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  })}
                />
              </>
            )}
          </Panel>
        )}

        {tab === "giving" && (
          <Panel title="Bank & amounts" intro="Used in the Donate window and the “Bank transfer” box. While the account number is empty, donors are asked to get the bank details on WhatsApp.">
            <SingleForm
              initial={settings(["bank_account_name", "bank_name", "bank_branch", "bank_account_number", "bank_note", "gift_presets", "min_gift_lkr"], ["gift_presets"])}
              save={saveDonateSettings}
              fields={[
                { name: "bank_account_name", label: "Account name", type: "text" },
                { name: "bank_name", label: "Bank", type: "text" },
                { name: "bank_branch", label: "Branch", type: "text" },
                { name: "bank_account_number", label: "Account number", type: "text" },
                { name: "bank_note", label: "Note under the bank details", type: "text", wide: true },
                { name: "gift_presets", label: "Amount buttons (LKR)", type: "lines", rows: 4, help: "One per line, up to 6, e.g. 2500." },
                { name: "min_gift_lkr", label: "Smallest gift (LKR)", type: "number", min: 0 },
              ]}
            />
          </Panel>
        )}

        {tab === "promises" && (
          <Panel title="Promises" intro="The three points under the top of the page, e.g. “Live, honest totals”.">
            {listEditor("promises", "Add a promise")}
          </Panel>
        )}

        {tab === "help" && (
          <>
            <Panel title="Other ways to help" intro="The ticked points in the green section.">
              {listEditor("help_ways", "Add a way to help")}
            </Panel>
            <Panel title="Share button">
              <SingleForm
                initial={settings(["share_message"])}
                save={saveDonateSettings}
                fields={[{ name: "share_message", label: "WhatsApp message for “Share on WhatsApp”", type: "text", wide: true, help: "{link} is replaced with the Donate page address." }]}
              />
            </Panel>
            <Panel title="Heading and photo">
              <SectionForm page="donate" sectionKey="help" info={SECTION_INFO.help} row={section("help")} open />
            </Panel>
          </>
        )}

        {tab === "faq" && (
          <Panel title="FAQ" intro="Questions at the bottom of the page.">
            <RecordList
              table="faqs"
              rows={data.faqs}
              fixed={{ page: "donate" }}
              addLabel="Add a question"
              blank={{ question: "", answer: "", published: true }}
              fields={[
                { name: "question", label: "Question", type: "text", wide: true },
                { name: "answer", label: "Answer", type: "textarea", rows: 4 },
                published,
              ]}
              summary={(r) => ({ title: String(r.question), detail: String(r.answer) })}
            />
          </Panel>
        )}

        {tab === "text" && (
          <>
            <Panel title="Google" intro="How the page appears in Google results.">
              <SingleForm
                initial={settings(["seo_title", "seo_description"])}
                save={saveDonateSettings}
                fields={[
                  { name: "seo_title", label: "Google title", type: "text", wide: true, help: "Up to 70 characters. “| Avadiya” is added after it." },
                  { name: "seo_description", label: "Google description", type: "textarea", rows: 2, help: "Up to 200 characters. Google shows about the first 160." },
                ]}
              />
            </Panel>
            <Panel title="Page text" intro="Headings, intros and photos for each part of the page, top to bottom. Untick “Show this section” to hide a section.">
              <SectionsEditor page="donate" keys={DONATE_SECTION_KEYS} info={SECTION_INFO} sections={data.sections} />
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}

function Panel({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="font-sans text-2xl font-semibold text-forest">{title}</h2>
      {intro && <p className="mt-1 max-w-2xl text-sm text-muted">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
