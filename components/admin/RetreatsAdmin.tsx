"use client";

import { useState, type ReactNode } from "react";
import { saveSettings } from "@/app/admin/actions";
import { RETREAT_SECTION_KEYS, type RetreatSectionKey } from "@/lib/cms/retreat-types";
import { dayCount, formatDateRange, formatPrice } from "@/lib/format";
import { RecordList, type Row } from "@/components/admin/RecordList";
import { SingleForm } from "@/components/admin/SingleForm";
import { SectionForm, SectionsEditor, type SectionInfo } from "@/components/admin/SectionsEditor";
import type { Field, Values } from "@/components/admin/fields";

export type RetreatsAdminData = {
  settings: Values | null;
  sections: Values[];
  programs: Row[];
  dates: Row[];
  itinerary: Row[];
  lists: Row[];
  photos: Row[];
  faqs: Row[];
  today: string;
};

const TABS = [
  { id: "dates", label: "Dates" },
  { id: "programs", label: "Retreat types" },
  { id: "itinerary", label: "Day by day" },
  { id: "included", label: "Included" },
  { id: "who", label: "Who it’s for" },
  { id: "day", label: "A day at the retreat" },
  { id: "stay", label: "Rooms & food" },
  { id: "rituals", label: "Rituals" },
  { id: "getting", label: "Getting there" },
  { id: "booking", label: "Booking & terms" },
  { id: "ravana", label: "Ravana Falls" },
  { id: "faq", label: "FAQ" },
  { id: "text", label: "Page text & Google" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const published: Field = { name: "published", label: "Show on the site", type: "checkbox" };

const SECTION_INFO: Record<RetreatSectionKey, SectionInfo> = {
  hero: { label: "Top of the page", image: true, message: "WhatsApp message for “Ask a question”", alwaysShown: true },
  reviews: { label: "Reviews heading", titleOnly: true },
  who: { label: "Who it’s for", image: true, message: "Closing line, e.g. “Small groups, all inclusive…”" },
  dates: { label: "Dates & prices" },
  terms: { label: "Booking terms", noLabel: true, hint: "Only shown when a deposit, payment or cancellation term is filled in (Booking & terms tab)." },
  included: { label: "What’s included", introHelp: "{price} is replaced with the lowest upcoming price, e.g. USD 250 (with both USD and LKR prices, the lowest USD one)." },
  day: { label: "A day at the retreat" },
  itinerary: { label: "Day by day", hint: "Only shown when the Day by day tab has entries." },
  stay: { label: "Where you stay" },
  food: { label: "Food", introHelp: "Leave a blank line between paragraphs." },
  rituals: { label: "Rituals & community" },
  getting: { label: "Getting there", image: true, message: "WhatsApp message for “Help me plan”", hint: "The photo shows before the map is opened." },
  booking: { label: "How to book", message: "WhatsApp message for “Reserve on WhatsApp”", hint: "Off by default: the date cards already take bookings." },
  ravana: { label: "Ravana Falls teaser", message: "WhatsApp message for “Tell me when it opens”" },
  faq: { label: "FAQ" },
  band: { label: "Closing band", message: "WhatsApp message", alwaysShown: true, titleOnly: true },
};

const STATUS_LABEL: Record<string, string> = { open: "Open", few: "Few spots left", full: "Full" };
const CURRENCIES = [
  { value: "USD", label: "USD (US dollars)" },
  { value: "LKR", label: "LKR (Sri Lankan rupees)" },
];
/** A retreat type saved before prices could be in LKR has no currency yet: USD. */
const currencyOf = (v: unknown) => (v === "LKR" ? "LKR" : "USD");

export function RetreatsAdmin({ data }: { data: RetreatsAdminData }) {
  const [tab, setTab] = useState<Tab>("dates");
  const programOptions = data.programs.map((p) => ({ value: p.id, label: String(p.name) }));
  const programOf = (id: unknown) => data.programs.find((p) => p.id === id);
  const list = (key: string) => data.lists.filter((l) => l.list_key === key);
  const photos = (section: string) => data.photos.filter((p) => p.section === section);
  const section = (key: RetreatSectionKey) => data.sections.find((s) => s.key === key) ?? {};
  const st = data.settings ?? {};
  const LIST_SETTINGS = ["included", "not_included", "room_facts", "what_to_bring"];
  const settings = (keys: string[]) => Object.fromEntries(keys.map((k) => [k, st[k] ?? (LIST_SETTINGS.includes(k) ? [] : "")])) as Values;
  const saveRetreatSettings = (v: Values) => saveSettings("retreats", v);

  const listEditor = (listKey: string, opts: { add: string; fields: Field[]; blank: Values; summary: (r: Row) => { title: ReactNode; detail?: ReactNode; thumb?: string } }) => (
    <RecordList table="list_items" rows={list(listKey)} fixed={{ page: "retreats", list_key: listKey }} addLabel={opts.add} blank={{ ...opts.blank, published: true }} fields={[...opts.fields, published]} summary={opts.summary} />
  );
  const photoEditor = (sectionKey: string, add: string, withSize: boolean) => (
    <RecordList
      table="page_photos"
      rows={photos(sectionKey)}
      fixed={{ page: "retreats", section: sectionKey }}
      addLabel={add}
      blank={{ image_url: "", image_alt: "", size: "", published: true }}
      fields={[
        { name: "image_url", label: "Photo", type: "image", folder: `retreats/${sectionKey}` },
        { name: "image_alt", label: "Photo description", type: "text", wide: true },
        ...(withSize
          ? ([{ name: "size", label: "Tile size", type: "select", options: [{ value: "", label: "Small" }, { value: "wide", label: "Wide" }, { value: "tall", label: "Tall" }, { value: "large", label: "Large" }] }] as Field[])
          : []),
        published,
      ]}
      summary={(r) => ({ title: String(r.image_alt), detail: withSize ? `Tile: ${r.size || "small"}` : undefined, thumb: String(r.image_url || "") })}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Retreats sections" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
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
        {tab === "dates" && (
          <Panel title="Dates" intro="Each date becomes a booking card. Empty fields use the retreat type’s values. Dates that have ended drop off the site by themselves.">
            {programOptions.length === 0 ? (
              <p className="text-muted">Add a retreat type first.</p>
            ) : (
              <RecordList
                table="retreat_dates"
                sortable={false}
                rows={data.dates}
                addLabel="Add dates"
                emptyText="No dates. The page shows “New dates coming soon”."
                blank={{ program_id: programOptions[0].value, start_date: "", end_date: "", status: "open", spots_left: "", price_usd: "", currency: "", price_note: "", offer: "", guide: "", summary: "", location: "", max_guests: "", max_participants: "", published: true }}
                fields={[
                  { name: "program_id", label: "Retreat type", type: "select", options: programOptions },
                  { name: "status", label: "Availability", type: "select", options: Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })) },
                  { name: "start_date", label: "First day", type: "date" },
                  { name: "end_date", label: "Last day", type: "date" },
                  { name: "max_participants", label: "Maximum participants", type: "number", min: 1, help: "Empty: the retreat type’s. Bookings made on the website count against it; when it fills up, the date shows as Full." },
                  { name: "spots_left", label: "Spots left", type: "number", min: 0, help: "Optional manual override. Leave empty to count from Maximum participants. 0 shows as Full." },
                  { name: "max_guests", label: "Most guests per booking", type: "number", min: 1, help: "Empty: the retreat type’s." },
                  { name: "price_usd", label: "Price", type: "number", min: 0, help: "Empty: the retreat type’s price and currency." },
                  { name: "currency", label: "Currency", type: "select", empty: "Same as the retreat type", options: CURRENCIES, help: "For this date’s own price." },
                  { name: "price_note", label: "Price note", type: "text", placeholder: "Empty: the type’s, e.g. all inclusive" },
                  { name: "offer", label: "Offer", type: "text", placeholder: "Empty: the type’s, e.g. Bring a friend: 20% off" },
                  { name: "guide", label: "Guided by", type: "text", placeholder: "Empty: the type’s" },
                  { name: "location", label: "Location", type: "text", placeholder: "Empty: the type’s" },
                  { name: "summary", label: "Card text", type: "textarea", rows: 2, help: "Empty: the type’s summary." },
                  published,
                ]}
                summary={(r) => {
                  const p = programOf(r.program_id);
                  const ended = String(r.end_date) < data.today;
                  const own = r.price_usd !== null && r.price_usd !== "";
                  const price = own ? Number(r.price_usd) : Number(p?.price_usd ?? 0);
                  const currency = currencyOf(own && r.currency ? r.currency : p?.currency);
                  return {
                    title: `${formatDateRange(String(r.start_date), String(r.end_date))} · ${p?.name ?? "?"}`,
                    detail: [
                      ended ? "Ended" : null,
                      `${dayCount(String(r.start_date), String(r.end_date))} days`,
                      Number(r.spots_left) === 0 && r.spots_left !== null && r.spots_left !== "" ? "Full" : STATUS_LABEL[String(r.status)],
                      r.spots_left !== null && r.spots_left !== "" ? `${r.spots_left} spots left` : null,
                      r.max_participants != null && r.max_participants !== ""
                        ? `max ${r.max_participants} participants`
                        : p?.group_size_max != null && p.group_size_max !== ""
                          ? `max ${p.group_size_max} participants`
                          : null,
                      formatPrice(price, currency),
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  };
                }}
              />
            )}
          </Panel>
        )}

        {tab === "programs" && (
          <Panel title="Retreat types" intro="E.g. Awakening Retreat. Dates take their price, offer and text from here unless they set their own. Hiding a type hides its dates.">
            <RecordList
              table="retreat_programs"
              rows={data.programs}
              addLabel="Add a retreat type"
              deleteWarning="All its dates and day-by-day plan are deleted too. To keep them, hide the type instead."
              blank={{ slug: "", name: "", summary: "", days: 4, nights: "", group_size_max: "", price_usd: 250, currency: "USD", price_note: "all inclusive", location: "Avadiya, Maligawila", guide: "", offer: "", max_guests: 8, published: true }}
              fields={[
                { name: "name", label: "Name", type: "text", placeholder: "e.g. Jungle Reset" },
                { name: "slug", label: "Short id", type: "text", placeholder: "e.g. jungle-reset", help: "Lowercase and dashes." },
                { name: "summary", label: "Summary (booking card)", type: "textarea", rows: 3 },
                { name: "days", label: "Days", type: "number", min: 1 },
                { name: "nights", label: "Nights", type: "number", min: 0, help: "Optional, e.g. 3." },
                { name: "price_usd", label: "Price", type: "number", min: 0, help: "Per person, in the currency below." },
                { name: "currency", label: "Currency", type: "select", options: CURRENCIES, help: "USD or LKR. Card payments are taken in this currency." },
                { name: "price_note", label: "Price note", type: "text", placeholder: "all inclusive" },
                { name: "group_size_max", label: "Maximum participants", type: "number", min: 1, help: "Per date, all bookings together. Dates can set their own. Empty: no limit." },
                { name: "max_guests", label: "Most guests per booking", type: "number", min: 1 },
                { name: "location", label: "Location", type: "text" },
                { name: "guide", label: "Guided by", type: "text" },
                { name: "offer", label: "Offer", type: "text", wide: true, placeholder: "e.g. Bring a friend: 20% off" },
                published,
              ]}
              summary={(r) => ({ title: String(r.name), detail: [`${r.days} days`, r.nights ? `${r.nights} nights` : null, formatPrice(Number(r.price_usd), currencyOf(r.currency)), r.price_note].filter(Boolean).join(" · ") })}
            />
          </Panel>
        )}

        {tab === "itinerary" && (
          <Panel title="Day by day" intro="The plan for each day of a retreat type. The section stays hidden while this is empty.">
            {programOptions.length === 0 ? (
              <p className="text-muted">Add a retreat type first.</p>
            ) : (
              <RecordList
                table="retreat_itinerary"
                rows={data.itinerary}
                addLabel="Add a day"
                emptyText="No day-by-day plan yet."
                blank={{ program_id: programOptions[0].value, day_label: `Day ${data.itinerary.length + 1}`, title: "", text: "", published: true }}
                fields={[
                  { name: "program_id", label: "Retreat type", type: "select", options: programOptions },
                  { name: "day_label", label: "Day", type: "text", placeholder: "Day 1" },
                  { name: "title", label: "Title", type: "text", wide: true, placeholder: "e.g. Arrive and settle" },
                  { name: "text", label: "What happens", type: "textarea", rows: 4 },
                  published,
                ]}
                summary={(r) => ({ title: `${r.day_label} · ${r.title}`, detail: [programOptions.length > 1 ? programOf(r.program_id)?.name : null, r.text].filter(Boolean).join(" · ") })}
              />
            )}
          </Panel>
        )}

        {tab === "included" && (
          <Panel title="What’s included" intro="The green “What’s included” section.">
            <SingleForm
              initial={settings(["included", "not_included"])}
              save={saveRetreatSettings}
              fields={[
                { name: "included", label: "Included", type: "lines", rows: 10 },
                { name: "not_included", label: "Not included", type: "lines", rows: 3, help: "One per line. Leave empty to hide." },
              ]}
            />
            <div className="mt-5">
              <SectionForm page="retreats" sectionKey="included" info={SECTION_INFO.included} row={section("included")} />
            </div>
          </Panel>
        )}

        {tab === "who" && (
          <Panel title="Who it’s for" intro="The points under “Is this for you?”.">
            {listEditor("who_points", {
              add: "Add a point",
              blank: { title: "", text: "" },
              fields: [
                { name: "title", label: "Title", type: "text", wide: true },
                { name: "text", label: "Text", type: "textarea", rows: 2 },
              ],
              summary: (r) => ({ title: String(r.title), detail: String(r.text) }),
            })}
            <div className="mt-5">
              <SectionForm page="retreats" sectionKey="who" info={SECTION_INFO.who} row={section("who")} />
            </div>
          </Panel>
        )}

        {tab === "day" && (
          <Panel title="A day at the retreat" intro="The timeline from first light to night.">
            {listEditor("day_rhythm", {
              add: "Add a moment",
              blank: { label: "", title: "", text: "", image_url: "", image_alt: "" },
              fields: [
                { name: "label", label: "Time of day", type: "text", placeholder: "e.g. First light" },
                { name: "title", label: "Title", type: "text" },
                { name: "text", label: "Text", type: "textarea", rows: 3 },
                { name: "image_url", label: "Photo", type: "image", folder: "retreats/day" },
                { name: "image_alt", label: "Photo description", type: "text", wide: true },
              ],
              summary: (r) => ({ title: `${r.label ? `${r.label} · ` : ""}${r.title}`, detail: String(r.text), thumb: String(r.image_url || "") }),
            })}
          </Panel>
        )}

        {tab === "stay" && (
          <>
            <Panel title="Rooms" intro="Facts next to the room photos, and the photo grid.">
              <SingleForm
                initial={settings(["room_facts"])}
                save={saveRetreatSettings}
                fields={[{ name: "room_facts", label: "Room facts", type: "lines", rows: 5, help: "One per line, e.g. Mosquito nets on every bed. Leave empty to hide." }]}
              />
              <div className="mt-5">{photoEditor("stay", "Add a room photo", true)}</div>
            </Panel>
            <Panel title="Food" intro="The food text is under Page text. All photos are shown, the first one large. Use the arrows to change the order.">
              <SingleForm
                initial={settings(["dietary_note"])}
                save={saveRetreatSettings}
                fields={[{ name: "dietary_note", label: "Dietary note", type: "text", wide: true, help: "e.g. Vegan and gluten-free on request. Leave empty to hide." }]}
              />
              <div className="mt-5">{photoEditor("food", "Add a food photo", false)}</div>
            </Panel>
          </>
        )}

        {tab === "rituals" && (
          <Panel title="Rituals & community" intro="The cards under “More than a retreat”.">
            {listEditor("rituals", {
              add: "Add a card",
              blank: { title: "", text: "", image_url: "", image_alt: "" },
              fields: [
                { name: "title", label: "Title", type: "text", wide: true },
                { name: "text", label: "Text", type: "textarea", rows: 2 },
                { name: "image_url", label: "Photo", type: "image", folder: "retreats/rituals" },
                { name: "image_alt", label: "Photo description", type: "text", wide: true },
              ],
              summary: (r) => ({ title: String(r.title), detail: String(r.text), thumb: String(r.image_url || "") }),
            })}
          </Panel>
        )}

        {tab === "getting" && (
          <>
            <Panel title="Getting there" intro="Meeting point, map and what to bring. The heading and intro are under Page text.">
              <SingleForm
                initial={settings(["meeting_point", "directions_url", "map_query", "what_to_bring"])}
                save={saveRetreatSettings}
                fields={[
                  { name: "meeting_point", label: "Meeting point", type: "text", placeholder: "Maligawila temple" },
                  { name: "map_query", label: "Map search", type: "text", help: "What the map looks up when opened." },
                  { name: "directions_url", label: "“Directions” link", type: "url", wide: true },
                  { name: "what_to_bring", label: "What to bring", type: "lines", rows: 6 },
                ]}
              />
            </Panel>
            <Panel title="Journeys" intro="Travel options, e.g. From Ella · about 2 hours · Tuk-tuk or taxi. Hidden while empty.">
              {listEditor("journeys", {
                add: "Add a journey",
                blank: { title: "", label: "", text: "" },
                fields: [
                  { name: "title", label: "From", type: "text", placeholder: "Ella" },
                  { name: "label", label: "How long", type: "text", placeholder: "about 2 hours" },
                  { name: "text", label: "How", type: "text", wide: true, placeholder: "Tuk-tuk or taxi" },
                ],
                summary: (r) => ({ title: `From ${r.title}`, detail: [r.label, r.text].filter(Boolean).join(" · ") }),
              })}
            </Panel>
          </>
        )}

        {tab === "booking" && (
          <>
            <Panel title="Booking terms" intro="Shown under the dates. Each one is hidden while empty.">
              <SingleForm
                initial={settings(["deposit", "payment", "cancellation"])}
                save={saveRetreatSettings}
                fields={[
                  { name: "deposit", label: "Deposit", type: "text", wide: true, placeholder: "e.g. USD 50 deposit to hold your place" },
                  { name: "payment", label: "Payment", type: "text", wide: true, placeholder: "e.g. Bank transfer, Wise or cash on arrival" },
                  { name: "cancellation", label: "Cancellation", type: "textarea", rows: 2, placeholder: "e.g. Full refund up to 14 days before the retreat" },
                ]}
              />
            </Panel>
            <Panel title="Booking card photos" intro="The swipeable photos on every date card.">
              {photoEditor("card", "Add a card photo", false)}
            </Panel>
            <Panel title="How to book: steps" intro="Used by the “How to book” section (off by default, turn it on under Page text).">
              {listEditor("booking_steps", {
                add: "Add a step",
                blank: { title: "", text: "" },
                fields: [
                  { name: "title", label: "Title", type: "text" },
                  { name: "text", label: "Text", type: "textarea", rows: 2 },
                ],
                summary: (r) => ({ title: String(r.title), detail: String(r.text) }),
              })}
            </Panel>
          </>
        )}

        {tab === "ravana" && (
          <Panel title="Ravana Falls teaser" intro="A banner for the next Avadiya space. Tick “Show this section” to put it on the page.">
            <SectionForm page="retreats" sectionKey="ravana" info={SECTION_INFO.ravana} row={section("ravana")} open />
          </Panel>
        )}

        {tab === "faq" && (
          <Panel title="FAQ" intro="Questions at the bottom of the page. Also sent to Google as FAQ structured data.">
            <RecordList
              table="faqs"
              rows={data.faqs}
              fixed={{ page: "retreats" }}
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
                save={saveRetreatSettings}
                fields={[
                  { name: "seo_title", label: "Google title", type: "text", wide: true, help: "Up to 70 characters." },
                  { name: "seo_description", label: "Google description", type: "textarea", rows: 2, help: "Up to 200 characters. Google shows about the first 160." },
                ]}
              />
            </Panel>
            <Panel title="Page text" intro="Headings, intros and photos for each part of the page, top to bottom. Untick “Show this section” to hide a section.">
              <SectionsEditor page="retreats" keys={RETREAT_SECTION_KEYS} info={SECTION_INFO} sections={data.sections} />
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
