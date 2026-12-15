import { cacheLife } from "next/cache";
import { retreats, type Retreat } from "@/data/retreats";
import { todayInSriLanka } from "@/lib/format";

/**
 * Upcoming retreats, soonest first. Cached and refreshed every few hours so
 * past dates drop off without a redeploy.
 */
export async function getUpcomingRetreats(limit = 3): Promise<Retreat[]> {
  "use cache";
  cacheLife("hours");
  const today = todayInSriLanka(new Date());
  return retreats
    .filter((r) => r.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, limit);
}
