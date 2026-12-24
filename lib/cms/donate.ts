import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { cmsEnabled } from "@/lib/supabase/env";
import { publicClient } from "@/lib/supabase/public";
import type { Section } from "@/lib/cms/ella-types";
import type { ListEntry } from "@/lib/cms/retreat-types";
import { DONATE_SECTION_KEYS, type Campaign, type DonateContent, type DonateSectionKey } from "@/lib/cms/donate-types";

/* Row shapes as stored in Supabase (see prisma/schema.prisma). */
type CampaignRow = {
  id: string; slug: string; title: string; category: string; summary: string; image_url: string; image_alt: string; image_position: string;
  goal_lkr: number; status: Campaign["status"]; start_date: string | null; end_date: string | null; location: string;
  impacts: { amount_lkr: number; label: string }[]; outcome: string;
};
type TotalRow = { campaign_id: string; raised_lkr: number; donors: number };
type SectionRow = { key: string; eyebrow: string; title: string; intro: string; image_url: string; image_alt: string; image_position: string; message: string; visible: boolean };
type ListRow = { id: string; list_key: string; label: string; title: string; text: string; image_url: string; image_alt: string };

/** A section missing from the database stays hidden instead of showing made-up text. */
const hiddenSection: Section = { eyebrow: "", title: "", intro: "", image: null, message: "", visible: false };

/**
 * Everything the Donate page shows. Read from Supabase only, on every visit, so CMS edits and
 * newly recorded gifts show straight away. `cache` shares one read between the parts of a page.
 * There is no fallback copy: if Supabase can't be read, the page shows app/donate/error.tsx
 * rather than campaigns or money totals that aren't real.
 */
export const getDonateContent = cache(async (): Promise<DonateContent> => {
  await connection(); // never prerender: always the current content
  if (!cmsEnabled) throw new Error("[cms] Supabase isn't configured: the Donate page has no content (see docs/cms-setup.md).");
  return loadFromSupabase();
});

async function loadFromSupabase(): Promise<DonateContent> {
  const db = publicClient();
  const [settings, sections, campaigns, totals, lists, faqs] = await Promise.all([
    db.from("donate_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("page_sections").select("*").eq("page", "donate"),
    db.from("donation_campaigns").select("*").eq("published", true).order("sort"),
    db.rpc("campaign_totals"),
    db.from("list_items").select("*").eq("page", "donate").eq("published", true).order("sort"),
    db.from("faqs").select("question, answer").eq("page", "donate").eq("published", true).order("sort"),
  ]);
  for (const r of [settings, sections, campaigns, totals, lists, faqs]) {
    if (r.error) throw r.error;
  }

  const st = settings.data;
  if (!st) throw new Error("[cms] donate_settings is empty: run `yarn db:seed` (see docs/cms-setup.md).");

  const sectionMap = Object.fromEntries(DONATE_SECTION_KEYS.map((k) => [k, hiddenSection])) as Record<DonateSectionKey, Section>;
  for (const row of (sections.data ?? []) as SectionRow[]) {
    if (!(DONATE_SECTION_KEYS as readonly string[]).includes(row.key)) continue;
    sectionMap[row.key as DonateSectionKey] = {
      eyebrow: row.eyebrow,
      title: row.title,
      intro: row.intro,
      image: row.image_url ? { src: row.image_url, alt: row.image_alt, position: row.image_position } : null,
      message: row.message,
      visible: row.visible,
    };
  }

  const totalBy = new Map(((totals.data ?? []) as TotalRow[]).map((t) => [t.campaign_id, t]));

  const listRows = (lists.data ?? []) as ListRow[];
  const list = (key: string): ListEntry[] =>
    listRows
      .filter((l) => l.list_key === key)
      .map((l) => ({ id: l.id, label: l.label, title: l.title, text: l.text, image: l.image_url || null, imageAlt: l.image_alt }));

  return {
    settings: {
      bank: { accountName: st.bank_account_name, bank: st.bank_name, branch: st.bank_branch, accountNumber: st.bank_account_number },
      bankNote: st.bank_note,
      presets: st.gift_presets ?? [],
      minLkr: st.min_gift_lkr,
      shareMessage: st.share_message,
      seoTitle: st.seo_title,
      seoDescription: st.seo_description,
    },
    sections: sectionMap,
    campaigns: ((campaigns.data ?? []) as CampaignRow[]).map((c): Campaign => {
      const t = totalBy.get(c.id);
      return {
        id: c.id,
        slug: c.slug,
        title: c.title,
        category: c.category,
        summary: c.summary,
        image: c.image_url,
        imageAlt: c.image_alt,
        imagePosition: c.image_position || undefined,
        goalLkr: c.goal_lkr,
        // bigint sums arrive as numbers or strings depending on size
        raisedLkr: Number(t?.raised_lkr ?? 0),
        donors: Number(t?.donors ?? 0),
        status: c.status,
        startDate: c.start_date ?? undefined,
        endDate: c.end_date ?? undefined,
        location: c.location,
        impact: (c.impacts ?? []).map((i) => ({ amountLkr: i.amount_lkr, label: i.label })),
        outcome: c.outcome || undefined,
      };
    }),
    promises: list("promises"),
    helpWays: list("help_ways"),
    faqs: ((faqs.data ?? []) as { question: string; answer: string }[]).map((f) => ({ q: f.question, a: f.answer })),
  };
}
