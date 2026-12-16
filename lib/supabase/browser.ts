"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

let client: ReturnType<typeof createBrowserClient> | undefined;

/** Browser client for the admin (photo uploads). Shares the login cookie with the server. */
export function browserClient() {
  client ??= createBrowserClient(supabaseUrl, supabaseAnonKey);
  return client;
}
