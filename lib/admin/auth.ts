import "server-only";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";

/**
 * Use at the top of every admin page and Server Action.
 * Returns a Supabase client acting as the admin; Row Level Security checks every write again.
 */
export async function requireAdmin() {
  const db = await serverClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await db.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) redirect("/admin/login?error=not-admin");

  return { db, user };
}
