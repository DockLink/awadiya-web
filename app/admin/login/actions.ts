"use server";

import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { cmsEnabled } from "@/lib/supabase/env";

export type LoginState = { error?: string; email?: string };

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!cmsEnabled) return { error: "Supabase isn't set up yet. See docs/cms-setup.md.", email };
  if (!email || !password) return { error: "Enter your email and password.", email };

  const db = await serverClient();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Wrong email or password.", email };

  const { data: admin } = await db.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await db.auth.signOut();
    return { error: "This account isn't an admin yet. Ask the site owner to add you.", email };
  }
  redirect("/admin/ella");
}

export async function signOut() {
  const db = await serverClient();
  await db.auth.signOut();
  redirect("/admin/login");
}
