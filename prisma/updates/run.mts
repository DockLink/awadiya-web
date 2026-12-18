/**
 * Applies a one-off content update (prisma/updates/*.sql) to a database that already has content.
 * Each file is one transaction and is written to keep edits made in /admin.
 *
 *   node prisma/updates/run.mts 2026-12-client-feedback.sql
 */
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { Client } from "pg";

const file = process.argv[2];
if (!file || !/^[\w.-]+\.sql$/.test(file)) throw new Error("Usage: node prisma/updates/run.mts <file>.sql");
const url = process.env.DIRECT_URL;
if (!url) throw new Error("DIRECT_URL is not set (see .env.example).");

const sql = await readFile(new URL(`./${file}`, import.meta.url), "utf8");
const db = new Client({ connectionString: url });
await db.connect();
try {
  await db.query(sql);
  console.log(`${file}: applied`);
} finally {
  await db.end();
}
