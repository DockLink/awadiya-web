import { redirect } from "next/navigation";

/** Bookings moved to the Dashboard. Old links and bookmarks keep working, filters included. */
export default async function Page({ searchParams }: PageProps<"/admin/bookings">) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) {
    const value = Array.isArray(v) ? v[0] : v;
    if (value) q.set(k, value);
  }
  q.set("section", q.get("item")?.startsWith("retreat:") ? "retreats" : "classes");
  redirect(`/admin/dashboard?${q.toString()}`);
}
