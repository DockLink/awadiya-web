import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { cmsEnabled } from "@/lib/supabase/env";
import { todayInSriLanka } from "@/lib/format";
import { AdminShell } from "@/components/admin/AdminShell";
import { DonateAdmin, type DonateAdminData } from "@/components/admin/DonateAdmin";
import type { Row } from "@/components/admin/RecordList";

export const metadata: Metadata = { title: "Donate" };

export default async function Page({ searchParams }: PageProps<"/admin/donate">) {
  const openGifts = (await searchParams).tab === "gifts";
  return (
    <AdminShell active="/admin/donate" title="Donate" viewHref="/donate">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Editor openGifts={openGifts} />
      </Suspense>
    </AdminShell>
  );
}

async function Editor({ openGifts }: { openGifts: boolean }) {
  if (!cmsEnabled) {
    return (
      <p className="rounded-2xl bg-white p-6 ring-1 ring-forest/10">
        Supabase isn&rsquo;t connected yet. Follow <code>docs/cms-setup.md</code>, then reload this page.
      </p>
    );
  }

  const { db } = await requireAdmin();
  // The admin sees hidden rows and the private gifts (Row Level Security allows it for admins only).
  const [settings, sections, campaigns, donations, lists, faqs] = await Promise.all([
    db.from("donate_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("page_sections").select("*").eq("page", "donate"),
    db.from("donation_campaigns").select("*").order("sort"),
    db.from("donations").select("*").order("received_on", { ascending: false }).order("created_at", { ascending: false }),
    db.from("list_items").select("*").eq("page", "donate").order("sort"),
    db.from("faqs").select("*").eq("page", "donate").order("sort"),
  ]);

  const failed = [settings, sections, campaigns, donations, lists, faqs].find((r) => r.error);
  if (failed?.error) {
    console.error("[admin] Donate load failed", failed.error);
    return (
      <p role="alert" className="rounded-2xl bg-clay/10 p-6 text-clay-dark">
        Couldn&rsquo;t load the content: {failed.error.message}. Has <code>yarn db:migrate</code> been run?
      </p>
    );
  }

  const rows = (r: { data: unknown }) => (r.data ?? []) as Row[];
  const st = settings.data as Record<string, unknown> | null;
  const data: DonateAdminData = {
    settings: st ? { ...st, gift_presets: ((st.gift_presets as number[]) ?? []).map(String) } : null,
    sections: rows(sections),
    // The form edits impact lines as text: "1,000 = one native sapling".
    campaigns: rows(campaigns).map((c) => ({
      ...c,
      impacts: ((c.impacts as { amount_lkr: number; label: string }[]) ?? []).map((i) => `${i.amount_lkr.toLocaleString("en-US")} = ${i.label}`),
    })),
    donations: rows(donations),
    lists: rows(lists),
    faqs: rows(faqs),
    today: todayInSriLanka(new Date()),
  };
  return <DonateAdmin data={data} openGifts={openGifts} />;
}
