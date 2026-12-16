"use client";

import { useState } from "react";
import { saveSection, saveSettings } from "@/app/admin/ella/actions";
import { DAYS, ELLA_SECTION_KEYS, EVENT_STATUSES, LEVELS, type EllaSectionKey } from "@/lib/cms/ella-types";
import { formatLkr } from "@/lib/format";
import { RecordList, type Row } from "@/components/admin/RecordList";
import { SingleForm } from "@/components/admin/SingleForm";
import type { Field, Values } from "@/components/admin/fields";

export type EllaAdminData = {
  settings: Values | null;
  sections: Values[];
  styles: Row[];
  sessions: Row[];
  events: Row[];
  closures: Row[];
  prices: Row[];
  quickFacts: Row[];
  joinSteps: Row[];
  people: Row[];
  photos: Row[];
  faqs: Row[];
  today: string;
};

const TABS = [
  { id: "styles", label: "Class types" },
  { id: "timetable", label: "Weekly timetable" },
  { id: "events", label: "Special classes" },
  { id: "closures", label: "Closed days" },
  { id: "prices", label: "Prices" },
  { id: "teachers", label: "Teachers" },
  { id: "photos", label: "Shala photos" },
  { id: "faq", label: "FAQ" },
  { id: "lists", label: "Quick facts & steps" },
  { id: "settings", label: "Details & booking" },
  { id: "text", label: "Page text" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const published: Field = { name: "published", label: "Show on the site", type: "checkbox" };

export function EllaAdmin({ data }: { data: EllaAdminData }) {
  const [tab, setTab] = useState<Tab>("styles");

  const styleOptions = data.styles.map((s) => ({ value: s.id, label: String(s.name) }));
  const teacherOptions = data.people.map((p) => ({ value: p.id, label: String(p.name) }));
  const nameOf = (rows: Row[], id: unknown) => rows.find((r) => r.id === id)?.name as string | undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Ella sections" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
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
        {tab === "styles" && (
          <Panel title="Class types" intro="The kinds of class you teach. Each bookable type gets a booking card; hidden types also hide their timetable classes.">
            <RecordList
              table="class_styles"
              rows={data.styles}
              addLabel="Add a class type"
              deleteWarning="Its weekly timetable classes are deleted too. To keep them, hide the type instead."
              blank={{ slug: "", name: "", description: "", image_url: "", image_alt: "", bookable: true, published: true }}
              fields={[
                { name: "name", label: "Name", type: "text", placeholder: "e.g. Kids yoga" },
                { name: "slug", label: "Short id", type: "text", placeholder: "e.g. kids-yoga", help: "Lowercase and dashes. Used in booking links; avoid changing it later." },
                { name: "description", label: "Description", type: "textarea", rows: 3 },
                { name: "image_url", label: "Photo", type: "image", folder: "ella/styles", help: "Portrait (3:4) works best." },
                { name: "image_alt", label: "Photo description", type: "text", wide: true, help: "What the photo shows, for screen readers and Google." },
                { name: "bookable", label: "Can be booked online", type: "checkbox", help: "Shows a booking card for this class type." },
                published,
              ]}
              summary={(r) => ({ title: String(r.name), detail: String(r.description || ""), thumb: String(r.image_url || "") })}
            />
          </Panel>
        )}

        {tab === "timetable" && (
          <Panel title="Weekly timetable" intro="Classes that repeat every week. Shown as the “Find your class” timetable. Times are Sri Lanka time.">
            {styleOptions.length === 0 ? (
              <p className="text-muted">Add a class type first.</p>
            ) : (
              <RecordList
                table="class_sessions"
                rows={data.sessions}
                addLabel="Add a timetable class"
                emptyText="No timetable yet. The section stays hidden until you add a class."
                blank={{ style_id: styleOptions[0]?.value ?? "", name: "", days: [...DAYS], start_time: "08:00", duration_min: 90, level: "All levels", teacher_id: "", published: true }}
                fields={[
                  { name: "name", label: "Class name", type: "text", placeholder: "e.g. Morning Hatha" },
                  { name: "style_id", label: "Class type", type: "select", options: styleOptions },
                  { name: "days", label: "Days", type: "days" },
                  { name: "start_time", label: "Start time", type: "time" },
                  { name: "duration_min", label: "Length (minutes)", type: "number", min: 10, max: 480 },
                  { name: "level", label: "Level", type: "select", options: LEVELS.map((l) => ({ value: l, label: l })) },
                  { name: "teacher_id", label: "Teacher", type: "select", options: teacherOptions, empty: "Not shown" },
                  published,
                ]}
                summary={(r) => ({
                  title: `${r.start_time} · ${r.name}`,
                  detail: [nameOf(data.styles, r.style_id), (r.days as string[]).length === 7 ? "Every day" : (r.days as string[]).join(", "), `${r.duration_min} min`, r.level, nameOf(data.people, r.teacher_id)]
                    .filter(Boolean)
                    .join(" · "),
                })}
              />
            )}
          </Panel>
        )}

        {tab === "events" && (
          <Panel title="Special classes" intro="One-off classes on a set date: workshops, full-moon sound journeys, guest teachers. Past dates drop off the site by themselves.">
            <RecordList
              table="class_events"
              sortable={false}
              rows={data.events}
              addLabel="Add a special class"
              emptyText="No special classes. The section stays hidden until you add one."
              blank={{ title: "", event_date: data.today, start_time: "18:00", duration_min: 90, style_id: "", teacher_id: "", description: "", image_url: "", image_alt: "", price_lkr: "", status: "open", published: true }}
              fields={[
                { name: "title", label: "Title", type: "text", wide: true, placeholder: "e.g. Full moon sound journey" },
                { name: "event_date", label: "Date", type: "date" },
                { name: "start_time", label: "Start time", type: "time" },
                { name: "duration_min", label: "Length (minutes)", type: "number", min: 10, max: 720 },
                { name: "price_lkr", label: "Price (LKR)", type: "number", min: 0, help: "Leave empty for the normal drop-in price." },
                { name: "style_id", label: "Class type", type: "select", options: styleOptions, empty: "None" },
                { name: "teacher_id", label: "Teacher", type: "select", options: teacherOptions, empty: "Not shown" },
                { name: "status", label: "Availability", type: "select", options: EVENT_STATUSES.map((s) => ({ value: s, label: { open: "Open", few: "Few spots left", full: "Full", cancelled: "Cancelled" }[s] })) },
                { name: "description", label: "Details", type: "textarea", rows: 4 },
                { name: "image_url", label: "Photo (optional)", type: "image", folder: "ella/events" },
                { name: "image_alt", label: "Photo description", type: "text", wide: true },
                published,
              ]}
              summary={(r) => ({
                title: `${r.event_date} · ${r.start_time} · ${r.title}`,
                detail: [String(r.event_date) < data.today ? "Past" : null, r.status !== "open" ? String(r.status) : null, r.price_lkr != null && r.price_lkr !== "" ? formatLkr(Number(r.price_lkr)) : "Drop-in price"]
                  .filter(Boolean)
                  .join(" · "),
                thumb: String(r.image_url || ""),
              })}
            />
          </Panel>
        )}

        {tab === "closures" && (
          <Panel title="Closed days" intro="Holidays and days off. They can't be picked when booking, and the timetable shows a “Closed on” note.">
            <RecordList
              table="class_closures"
              sortable={false}
              rows={data.closures}
              addLabel="Add a closed day"
              emptyText="No closed days coming up."
              blank={{ closed_on: data.today, reason: "" }}
              fields={[
                { name: "closed_on", label: "Date", type: "date" },
                { name: "reason", label: "Reason (shown on the site)", type: "text", placeholder: "e.g. Poya day" },
              ]}
              summary={(r) => ({ title: String(r.closed_on), detail: String(r.reason || "") })}
            />
          </Panel>
        )}

        {tab === "prices" && (
          <Panel title="Prices" intro="Drop-in, class packs, private sessions. The drop-in price used on booking cards is under “Details & booking”.">
            <RecordList
              table="price_items"
              rows={data.prices}
              addLabel="Add a price"
              blank={{ name: "", price_lkr: "", unit: "per class", description: "", featured: false, published: true }}
              fields={[
                { name: "name", label: "Name", type: "text", placeholder: "e.g. 5-class pack" },
                { name: "price_lkr", label: "Price (LKR)", type: "number", min: 0 },
                { name: "unit", label: "Unit", type: "text", placeholder: "per class / per pack / per person" },
                { name: "description", label: "Description", type: "textarea", rows: 2 },
                { name: "featured", label: "Highlight this price", type: "checkbox" },
                published,
              ]}
              summary={(r) => ({ title: `${r.name} · ${formatLkr(Number(r.price_lkr))} ${r.unit}`, detail: String(r.description || "") })}
            />
          </Panel>
        )}

        {tab === "teachers" && (
          <Panel title="Teachers" intro="People shown on this page. The same list will be used on Our Story.">
            <RecordList
              table="people"
              rows={data.people}
              addLabel="Add a teacher"
              blank={{ name: "", role: "", bio: "", styles: [], photo_url: "", photo_alt: "", show_on_ella: true, show_on_story: true, published: true }}
              fields={[
                { name: "name", label: "Name", type: "text" },
                { name: "role", label: "Role", type: "text", placeholder: "e.g. Yoga teacher" },
                { name: "bio", label: "Bio", type: "textarea", rows: 4 },
                { name: "styles", label: "Teaches", type: "lines", rows: 3, help: "One style per line, e.g. Hatha. Leave empty to hide." },
                { name: "photo_url", label: "Photo", type: "image", folder: "people", help: "Square works best. Without a photo, the first letter of the name is shown." },
                { name: "photo_alt", label: "Photo description", type: "text", wide: true },
                { name: "show_on_ella", label: "Show on the Ella page", type: "checkbox" },
                { name: "show_on_story", label: "Show on Our Story", type: "checkbox" },
                published,
              ]}
              summary={(r) => ({ title: String(r.name), detail: [r.role, r.show_on_ella ? null : "Not on Ella page"].filter(Boolean).join(" · "), thumb: String(r.photo_url || "") })}
            />
          </Panel>
        )}

        {tab === "photos" && (
          <Panel title="Shala photos" intro="The photo grid in “The shala” section. Tap a photo on the site to see it full screen.">
            <RecordList
              table="page_photos"
              rows={data.photos}
              fixed={{ page: "ella", section: "shala" }}
              addLabel="Add a photo"
              blank={{ image_url: "", image_alt: "", size: "", published: true }}
              fields={[
                { name: "image_url", label: "Photo", type: "image", folder: "ella/shala" },
                { name: "image_alt", label: "Photo description", type: "text", wide: true },
                { name: "size", label: "Tile size", type: "select", options: [{ value: "", label: "Small" }, { value: "wide", label: "Wide" }, { value: "tall", label: "Tall" }, { value: "large", label: "Large" }] },
                published,
              ]}
              summary={(r) => ({ title: String(r.image_alt), detail: r.size ? `Tile: ${r.size}` : "Tile: small", thumb: String(r.image_url || "") })}
            />
          </Panel>
        )}

        {tab === "faq" && (
          <Panel title="FAQ" intro="Questions at the bottom of the page. Also sent to Google as FAQ structured data.">
            <RecordList
              table="faqs"
              rows={data.faqs}
              fixed={{ page: "ella" }}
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

        {tab === "lists" && (
          <>
            <Panel title="Quick facts" intro="The strip under the reviews. The drop-in price is always shown first.">
              <RecordList
                table="list_items"
                rows={data.quickFacts}
                fixed={{ page: "ella", list_key: "quick_facts" }}
                addLabel="Add a fact"
                blank={{ title: "", text: "", published: true }}
                fields={[{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Short line", type: "text" }, published]}
                summary={(r) => ({ title: String(r.title), detail: String(r.text) })}
              />
            </Panel>
            <Panel title="How to join: steps" intro="Shown in the “How to join” section (turn it on under Page text).">
              <RecordList
                table="list_items"
                rows={data.joinSteps}
                fixed={{ page: "ella", list_key: "join_steps" }}
                addLabel="Add a step"
                blank={{ title: "", text: "", published: true }}
                fields={[{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 2 }, published]}
                summary={(r) => ({ title: String(r.title), detail: String(r.text) })}
              />
            </Panel>
          </>
        )}

        {tab === "settings" && <SettingsPanel settings={data.settings} />}
        {tab === "text" && <SectionsPanel sections={data.sections} />}
      </div>
    </div>
  );
}

function Panel({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="font-sans text-2xl font-semibold text-forest">{title}</h2>
      {intro && <p className="mt-1 max-w-2xl text-sm text-muted">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/* ---------- Details & booking (ella_settings) ---------- */
function SettingsPanel({ settings }: { settings: Values | null }) {
  const s = settings ?? {};
  const initial: Values = {
    open_hours: s.open_hours ?? "9:00 am – 8:00 pm",
    drop_in_price_lkr: s.drop_in_price_lkr ?? 3500,
    walk_ins_welcome: s.walk_ins_welcome === true ? "yes" : s.walk_ins_welcome === false ? "no" : "unknown",
    address_line: s.address_line ?? "",
    plus_code: s.plus_code ?? "",
    map_query: s.map_query ?? "",
    directions_url: s.directions_url ?? "",
    walking_directions: s.walking_directions ?? "",
    what_to_bring: s.what_to_bring ?? [],
    facilities: s.facilities ?? [],
    payment_methods: s.payment_methods ?? [],
    booking_days_ahead: s.booking_days_ahead ?? 14,
    guide_text: s.guide_text ?? "",
    max_guests: s.max_guests ?? 10,
    seo_title: s.seo_title ?? "",
    seo_description: s.seo_description ?? "",
  };
  return (
    <Panel title="Details & booking" intro="Opening hours, price, address and booking options for the Ella shala.">
      <SingleForm
        initial={initial}
        save={saveSettings}
        fields={[
          { name: "open_hours", label: "Opening hours", type: "text", placeholder: "9:00 am – 8:00 pm" },
          { name: "drop_in_price_lkr", label: "Drop-in price (LKR)", type: "number", min: 0, help: "Used on the booking cards, hero and quick facts." },
          { name: "walk_ins_welcome", label: "Walk-ins", type: "select", options: [{ value: "unknown", label: "Not decided (say “message us”)" }, { value: "yes", label: "Welcome" }, { value: "no", label: "Message first" }] },
          { name: "max_guests", label: "Most guests per booking", type: "number", min: 1, max: 50 },
          { name: "booking_days_ahead", label: "Bookable days ahead", type: "number", min: 1, max: 90 },
          { name: "guide_text", label: "“Guided by …” on booking cards", type: "text" },
          { name: "what_to_bring", label: "What to bring", type: "lines" },
          { name: "facilities", label: "At the shala (facilities)", type: "lines", help: "One per line, e.g. Drinking water. Leave empty to hide." },
          { name: "payment_methods", label: "Payment methods", type: "lines", rows: 3, help: "One per line, e.g. Cash (LKR). Leave empty to hide." },
          { name: "address_line", label: "Address", type: "text", placeholder: "Wellawaya Road, Ella" },
          { name: "plus_code", label: "Google Maps plus code", type: "text" },
          { name: "map_query", label: "Map search", type: "text", help: "What the map looks up when opened." },
          { name: "directions_url", label: "“Get directions” link", type: "url", wide: true },
          { name: "walking_directions", label: "Walking directions from Ella town", type: "textarea", rows: 3, help: "Leave empty to hide." },
          { name: "seo_title", label: "Google title", type: "text", wide: true, help: "Up to 70 characters." },
          { name: "seo_description", label: "Google description", type: "textarea", rows: 2, help: "Up to 170 characters." },
        ]}
      />
    </Panel>
  );
}

/* ---------- Page text (page_sections) ---------- */
const SECTION_INFO: Record<EllaSectionKey, { label: string; image?: boolean; message?: string; hint?: string }> = {
  hero: { label: "Top of the page", image: true, message: "WhatsApp message for “Message us”" },
  reviews: { label: "Reviews heading" },
  book: { label: "Book a class" },
  schedule: { label: "Weekly timetable", hint: "Only shown when the timetable has classes." },
  events: { label: "Special classes", message: "WhatsApp message start, e.g. “Hi, I'd like to join ”", hint: "Only shown when there are upcoming special classes." },
  styles: { label: "Class types" },
  prices: { label: "Prices" },
  join: { label: "How to join", image: true, message: "WhatsApp message for the button" },
  teachers: { label: "Teachers" },
  shala: { label: "The shala" },
  find: { label: "Find us", image: true, hint: "The photo shows before the map is opened." },
  faq: { label: "FAQ" },
  crosssell: { label: "Retreat banner", image: true, message: "Link text" },
  band: { label: "Closing band", message: "WhatsApp message" },
};

function SectionsPanel({ sections }: { sections: Values[] }) {
  return (
    <Panel title="Page text" intro="Headings, intros and photos for each part of the page, top to bottom. Untick “Show this section” to hide a section.">
      <div className="space-y-5">
        {ELLA_SECTION_KEYS.map((key) => {
          const info = SECTION_INFO[key];
          const row = sections.find((s) => s.key === key) ?? {};
          const fields: Field[] = [
            { name: "eyebrow", label: "Small label above", type: "text" },
            { name: "title", label: "Heading", type: "text" },
            { name: "intro", label: "Intro", type: "textarea", rows: 2 },
            ...(info.image
              ? ([
                  { name: "image_url", label: "Photo", type: "image", folder: "ella/sections" },
                  { name: "image_alt", label: "Photo description", type: "text" },
                  { name: "image_position", label: "Photo focus", type: "text", help: "Where to keep in view when cropped, e.g. 50% 40% (left→right, top→bottom)." },
                ] as Field[])
              : []),
            ...(info.message ? ([{ name: "message", label: info.message, type: "text", wide: true }] as Field[]) : []),
            ...(key === "hero" || key === "band" ? [] : ([{ name: "visible", label: "Show this section", type: "checkbox" }] as Field[])),
          ];
          const initial: Values = {
            eyebrow: row.eyebrow ?? "",
            title: row.title ?? "",
            intro: row.intro ?? "",
            image_url: row.image_url ?? "",
            image_alt: row.image_alt ?? "",
            image_position: row.image_position ?? "",
            message: row.message ?? "",
            visible: row.visible ?? true,
          };
          return (
            <details key={key} className="group rounded-2xl bg-white ring-1 ring-forest/10 open:ring-forest/25">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 font-medium text-forest [&::-webkit-details-marker]:hidden">
                <span>
                  {info.label}
                  {initial.visible === false && <span className="ml-2 rounded-full bg-stone px-2 py-0.5 text-xs font-normal text-muted">Hidden</span>}
                  <span className="block text-sm font-normal text-muted">{String(initial.title)}</span>
                </span>
                <span aria-hidden className="text-clay transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="border-t border-forest/10">
                <SingleForm description={info.hint} initial={initial} extra={{ key }} save={saveSection} fields={fields} />
              </div>
            </details>
          );
        })}
      </div>
    </Panel>
  );
}
