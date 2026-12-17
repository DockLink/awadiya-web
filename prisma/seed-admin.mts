/**
 * Creates the CMS admin account from .env:
 *
 *   ADMIN_EMAIL=...
 *   ADMIN_PASSWORD=...        (at least 8 characters)
 *
 *   yarn db:seed:admin                     creates the Supabase user (if missing) and makes it an admin
 *   yarn db:seed:admin --reset-password    also sets an existing user's password to ADMIN_PASSWORD
 *
 * Safe to re-run. Needs SUPABASE_URL, SUPABASE_SECRET_KEY and DIRECT_URL.
 * After the first run you can delete ADMIN_PASSWORD from .env: it is only used here.
 */
import "dotenv/config";
import { createClient, type User } from "@supabase/supabase-js";
import { Client } from "pg";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set in .env`);
  return value;
}

const email = required("ADMIN_EMAIL").toLowerCase();
const supabaseUrl = required("SUPABASE_URL");
const secretKey = required("SUPABASE_SECRET_KEY");
const databaseUrl = required("DIRECT_URL");
const resetPassword = process.argv.includes("--reset-password");

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("ADMIN_EMAIL is not a valid email address");

const auth = createClient(supabaseUrl, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
}).auth.admin;

async function findUser(): Promise<User | undefined> {
  for (let page = 1; ; page++) {
    const { data, error } = await auth.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user || data.users.length < 1000) return user;
  }
}

function password(): string {
  const value = required("ADMIN_PASSWORD");
  if (value.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  return value;
}

let user = await findUser();
if (!user) {
  const { data, error } = await auth.createUser({ email, password: password(), email_confirm: true });
  if (error) throw error;
  user = data.user;
  console.log(`Created Supabase user ${email}`);
} else if (resetPassword) {
  const { error } = await auth.updateUserById(user.id, { password: password(), email_confirm: true });
  if (error) throw error;
  console.log(`User ${email} already existed: password reset`);
} else {
  console.log(`User ${email} already exists (password unchanged; use --reset-password to set it)`);
}

const db = new Client({ connectionString: databaseUrl });
await db.connect();
try {
  const { rowCount } = await db.query(
    `insert into public.admins (user_id, email) values ($1, $2)
     on conflict (user_id) do update set email = excluded.email
     where admins.email is distinct from excluded.email`,
    [user.id, email],
  );
  const { rows } = await db.query("select count(*)::int as n from public.admins where user_id = $1", [user.id]);
  if (rows[0].n !== 1) throw new Error("Could not add the user to public.admins");
  console.log(rowCount ? `${email} is now an admin: sign in at /admin/login` : `${email} was already an admin`);
} finally {
  await db.end();
}
