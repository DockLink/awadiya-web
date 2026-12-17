/**
 * Fills the CMS with the website's current content (prisma/seed/*.sql).
 *
 *   yarn db:seed            seeds only the pages that have no content yet
 *   yarn db:seed --force    re-seeds every page, REPLACING anything edited in /admin
 *                           (for Donate this also deletes the recorded gifts)
 */
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { Client } from "pg";

const pages = [
  { name: "Ella Classes", file: "ella.sql", hasContent: "select 1 from public.ella_settings" },
  { name: "Retreats", file: "retreats.sql", hasContent: "select 1 from public.retreat_settings" },
  { name: "Donate", file: "donate.sql", hasContent: "select 1 from public.donate_settings" },
];

const force = process.argv.includes("--force");
const url = process.env.DIRECT_URL;
if (!url) throw new Error("DIRECT_URL is not set (see .env.example).");

const db = new Client({ connectionString: url });
await db.connect();
try {
  for (const page of pages) {
    const { rowCount } = await db.query(page.hasContent);
    if (rowCount && !force) {
      console.log(`${page.name}: already has content, skipped (use --force to replace it)`);
      continue;
    }
    const sql = await readFile(new URL(`./seed/${page.file}`, import.meta.url), "utf8");
    await db.query(sql); // each file is one transaction (begin … commit)
    console.log(`${page.name}: seeded`);
  }
} finally {
  await db.end();
}
