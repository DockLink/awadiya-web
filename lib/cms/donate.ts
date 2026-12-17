import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cmsEnabled } from "@/lib/supabase/env";
import { publicClient } from "@/lib/supabase/public";
import type { Campaign } from "@/data/campaigns";
import type { Section } from "@/lib/cms/ella-types";
import type { ListEntry } from "@/lib/cms/retreat-types";
import { donateFallback, donateSectionDefaults } from "@/lib/cms/donate-fallback";
import { DONATE_SECTION_KEYS, type DonateContent, type DonateSectionKey } from "@/lib/cms/donate-types";

/** Cache tag for the Donate page. Saving a campaign or recording a gift expires it. */
export const DONATE_TAG = "donate";

/* Row shapes as stored in Supabase (see supabase/migrations/0003_donate_cms.sql). */
type CampaignRow = {
  id: string; slug: string; title: string; category: string; summary: string; image_url: string; image_alt: string; image_position: string;
  goal_lkr: number; status: Campaign["status"]; start_date: string | null; end_date: string | null; location: string;
  impacts: { amount_lkr: number; label: string }[]; outcome: string;
};
type TotalRow = { campaign_id: string; raised_lkr: number; donors: number };
type SectionRow = { key: string; eyebrow: string; title: string; intro: string; image_url: string; image_alt: string; image_position: string; message: string; visible: boolean };
type ListRow = { id: string; list_key: string; label: string; title: string; text: string; image_url: string; image_alt: string };

/** Everything the Donate page shows. Cached; admin saves call updateTag("donate"). */
export async function getDonateContent(): Promise<DonateContent> {
  "use cache";
  cacheTag(DONATE_TAG);

  if (!cmsEnabled) {
    cacheLife("hours");
    return donateFallback();
  }
  try {
    const content = await loadFromSupabase();
    cacheLife("hours");
    return content;
  } catch (error) {
    console.error("[cms] Donate content could not be loaded from Supabase; using data/*.ts", error);
    cacheLife("minutes");
    return donateFallback();
  }
}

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

  const fallback = donateFallback();
  const st = settings.data;

  const sectionMap: Record<DonateSectionKey, Section> = { ...donateSectionDefaults };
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
    source: "cms",
    settings: st
      ? {
          bank: { accountName: st.bank_account_name, bank: st.bank_name, branch: st.bank_branch, accountNumber: st.bank_account_number },
          bankNote: st.bank_note,
          presets: (st.gift_presets ?? []).length ? st.gift_presets : fallback.settings.presets,
          minLkr: st.min_gift_lkr,
          shareMessage: st.share_message,
          seoTitle: st.seo_title || fallback.settings.seoTitle,
          seoDescription: st.seo_description || fallback.settings.seoDescription,
        }
      : fallback.settings,
    sections: sectionMap,
    campaigns: ((campaigns.data ?? []) as CampaignRow[]).map((c) => {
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
