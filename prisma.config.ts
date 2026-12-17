import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations go through Supabase's session pooler (DIRECT_URL): the transaction pooler
// (DATABASE_URL, port 6543) can't run them. The app itself connects with DATABASE_URL.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.mts",
  },
  // Optional so `prisma generate` (run on install, e.g. in the Cloudflare build) works without
  // database credentials; migrate / seed / studio need DIRECT_URL in .env.
  datasource: process.env.DIRECT_URL ? { url: process.env.DIRECT_URL } : undefined,
});
