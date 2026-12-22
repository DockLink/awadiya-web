import type { Retreat } from "@/data/retreats";
import { getRetreatContent } from "@/lib/cms/retreats";

/** Upcoming retreat dates, soonest first. Edited in the CMS (/admin/retreats), read on every visit. */
export async function getUpcomingRetreats(limit = 3): Promise<Retreat[]> {
  const { dates } = await getRetreatContent();
  return dates.slice(0, limit);
}
