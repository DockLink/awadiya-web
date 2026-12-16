import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { cmsEnabled } from "@/lib/supabase/env";
import { todayInSriLanka } from "@/lib/format";
import { AdminShell } from "@/components/admin/AdminShell";
import { EllaAdmin, type EllaAdminData } from "@/components/admin/EllaAdmin";
import type { Row } from "@/components/admin/RecordList";

export const metadata: Metadata = { title: "Ella Classes" };

export default function Page() {
  return (
    <AdminShell active="/admin/ella" title="Ella Classes" viewHref="/ella-yoga-classes">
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
  const [settings, sections, lists, styles, sessions, events, closures, prices, people, photos, faqs] = await Promise.all([
    db.from("ella_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("page_sections").select("*").eq("page", "ella"),
    db.from("list_items").select("*").eq("page", "ella").order("sort"),
    db.from("class_styles").select("*").order("sort"),
    db.from("class_sessions").select("*").order("start_time").order("sort"),
    db.from("class_events").select("*").order("event_date", { ascending: false }).order("start_time"),
    db.from("class_closures").select("*").order("closed_on"),
    db.from("price_items").select("*").order("sort"),
    db.from("people").select("*").order("sort"),
    db.from("page_photos").select("*").eq("page", "ella").eq("section", "shala").order("sort"),
    db.from("faqs").select("*").eq("page", "ella").order("sort"),
  ]);

  const failed = [settings, sections, lists, styles, sessions, events, closures, prices, people, photos, faqs].find((r) => r.error);
  if (failed?.error) {
    console.error("[admin] Ella load failed", failed.error);
    return (
      <p role="alert" className="rounded-2xl bg-clay/10 p-6 text-clay-dark">
        Couldn&rsquo;t load the content: {failed.error.message}. Have the SQL files in <code>supabase/</code> been run?
      </p>
    );
  }

  const today = todayInSriLanka(new Date());
  const rows = (r: { data: unknown }) => (r.data ?? []) as Row[];
  const listRows = rows(lists);
  const data: EllaAdminData = {
    settings: settings.data,
    sections: rows(sections),
    styles: rows(styles),
    sessions: rows(sessions),
    // Upcoming first (soonest at the top), then past ones.
    events: [...rows(events).filter((e) => String(e.event_date) >= today).reverse(), ...rows(events).filter((e) => String(e.event_date) < today)],
    closures: rows(closures).filter((c) => String(c.closed_on) >= today),
    prices: rows(prices),
    quickFacts: listRows.filter((l) => l.list_key === "quick_facts"),
    joinSteps: listRows.filter((l) => l.list_key === "join_steps"),
    people: rows(people),
    photos: rows(photos),
    faqs: rows(faqs),
    today,
  };
  return <EllaAdmin data={data} />;
}
