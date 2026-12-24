import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/supabase/env";

/**
 * Server-only client with the Supabase secret key: Row Level Security does NOT apply.
 * Only for tables no visitor may read (online_payments, payment_events, bookings, donations). Never pass it
 * data from a visitor without checking it first.
 */
export function adminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !key) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set for online payments.");
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
