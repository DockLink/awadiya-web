import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { cmsEnabled } from "@/lib/supabase/env";
import { todayInSriLanka } from "@/lib/format";
import { AdminShell } from "@/components/admin/AdminShell";
import { Dashboard } from "@/components/admin/dashboard/Dashboard";
import { SECTIONS, readParams, type Params } from "@/components/admin/dashboard/params";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Page({ searchParams }: PageProps<"/admin/dashboard">) {
  const today = todayInSriLanka(new Date());
  const p = readParams(await searchParams, today);
  return (
    <AdminShell active="/admin/dashboard" title="Dashboard" viewHref={SECTIONS[p.section].site}>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Content p={p} today={today} />
      </Suspense>
    </AdminShell>
  );
}

async function Content({ p, today }: { p: Params; today: string }) {
  if (!cmsEnabled) {
    return <p className="rounded-2xl bg-white p-6 ring-1 ring-forest/10">Supabase isn&rsquo;t connected yet. Follow <code>docs/cms-setup.md</code>, then reload this page.</p>;
  }
  const { db } = await requireAdmin();
  return <Dashboard db={db} p={p} today={today} />;
}
