import { cacheLife, cacheTag } from "next/cache";
import type { Retreat } from "@/data/retreats";
import { getRetreatContent, RETREATS_TAG } from "@/lib/cms/retreats";

/**
 * Upcoming retreat dates, soonest first. Edited in the CMS (/admin/retreats).
 * Cached and refreshed every few hours so past dates drop off without a redeploy.
 */
export async function getUpcomingRetreats(limit = 3): Promise<Retreat[]> {
  "use cache";
  cacheTag(RETREATS_TAG);
  cacheLife("hours");
  const { dates } = await getRetreatContent();
  return dates.slice(0, limit);
}
