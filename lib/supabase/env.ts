import "server-only";

/** Server-side Supabase settings. */
export const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey =
  process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** false until both env vars are set: the site then uses the content in data/*.ts. */
export const cmsEnabled = Boolean(supabaseUrl && supabaseAnonKey);

/** Storage bucket for photos uploaded in the admin. */
export const MEDIA_BUCKET = "media";
