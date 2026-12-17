import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

/**
 * Prisma client for server code. It connects as the database owner, so Row Level Security
 * does NOT apply: never use it with data from a visitor without checking they're allowed.
 * The public pages and /admin still go through Supabase (lib/supabase), where RLS applies.
 *
 * DATABASE_URL is Supabase's transaction pooler (port 6543), the right choice for serverless.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set (see .env.example).");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

export const db = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
