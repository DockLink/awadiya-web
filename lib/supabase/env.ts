/** Public Supabase settings. Both are safe in the browser; data is protected by Row Level Security. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** false until both env vars are set: the site then uses the content in data/*.ts. */
export const cmsEnabled = Boolean(supabaseUrl && supabaseAnonKey);

/** Storage bucket for photos uploaded in the admin. */
export const MEDIA_BUCKET = "media";
