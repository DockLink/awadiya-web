import { getUpcomingRetreats } from "@/lib/retreats";
import { formatDateRange } from "@/lib/format";

/** Options for "Interested in". Retreat dates come from the CMS (lib/retreats.ts). */
export async function getInquiryOptions() {
  const retreats = await getUpcomingRetreats(10);
  return [
    { value: "Ella class", key: "ella" },
    ...retreats.map((r) => ({ value: `Retreat: ${formatDateRange(r.start, r.end)}`, key: `retreat:${r.start}` })),
    { value: retreats.length ? "Retreat: other dates" : "Retreat", key: "retreat" },
    { value: "Ravana Falls", key: "ravana" },
    { value: "Something else", key: "other" },
  ];
}
