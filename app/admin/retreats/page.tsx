import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { cmsEnabled } from "@/lib/supabase/env";
import { todayInSriLanka } from "@/lib/format";
import { AdminShell } from "@/components/admin/AdminShell";
import { RetreatsAdmin, type RetreatsAdminData } from "@/components/admin/RetreatsAdmin";
import type { Row } from "@/components/admin/RecordList";

export const metadata: Metadata = { title: "Retreats" };

export default function Page() {
  return (
    <AdminShell active="/admin/retreats" title="Retreats" viewHref="/retreats">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Editor />
      </Suspense>
    </AdminShell>
  );
}

async function Editor() {
  if (!cmsEnabled) {
    return (
      <p className="rounded-2xl bg-white p-6 ring-1 ring-forest/10">
        Supabase isn&rsquo;t connected yet. Follow <code>docs/cms-setup.md</code>, then reload this page.
      </p>
    );
  }

  const { db } = await requireAdmin();
  // The admin sees hidden rows too (Row Level Security allows it for admins).
  const [settings, sections, programs, dates, itinerary, lists, photos, faqs] = await Promise.all([
    db.from("retreat_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("page_sections").select("*").eq("page", "retreats"),
    db.from("retreat_programs").select("*").order("sort"),
    db.from("retreat_dates").select("*").order("start_date"),
    db.from("retreat_itinerary").select("*").order("sort"),
    db.from("list_items").select("*").eq("page", "retreats").order("sort"),
    db.from("page_photos").select("*").eq("page", "retreats").order("sort"),
    db.from("faqs").select("*").eq("page", "retreats").order("sort"),
  ]);

  const failed = [settings, sections, programs, dates, itinerary, lists, photos, faqs].find((r) => r.error);
  if (failed?.error) {
    console.error("[admin] Retreats load failed", failed.error);
    return (
      <p role="alert" className="rounded-2xl bg-clay/10 p-6 text-clay-dark">
        Couldn&rsquo;t load the content: {failed.error.message}. Have the SQL files in <code>supabase/</code> been run?
      </p>
    );
  }

  const today = todayInSriLanka(new Date());
  const rows = (r: { data: unknown }) => (r.data ?? []) as Row[];
  const allDates = rows(dates);
  const data: RetreatsAdminData = {
    settings: settings.data,
    sections: rows(sections),
    programs: rows(programs),
    // Upcoming first (soonest at the top), then ended ones, most recent first.
    dates: [...allDates.filter((d) => String(d.end_date) >= today), ...allDates.filter((d) => String(d.end_date) < today).reverse()],
    itinerary: rows(itinerary),
    lists: rows(lists),
    photos: rows(photos),
    faqs: rows(faqs),
    today,
  };
  return <RetreatsAdmin data={data} />;
}
