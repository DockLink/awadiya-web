"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { ELLA_TAG } from "@/lib/cms/ella";
import { SORTABLE, TABLES, sectionSchema, settingsSchema, tableSchemas, type TableName } from "@/lib/admin/ella-schemas";

/** What every admin action returns to the form. */
export type ActionResult = { ok: true; id?: string } | { ok: false; error: string; fields?: Record<string, string> };

function invalid(error: z.ZodError): ActionResult {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    fields[key] ??= issue.message;
  }
  return { ok: false, error: "Please check the highlighted fields.", fields };
}

/** Database errors in plain words. */
function dbError(e: { code?: string; message: string }): ActionResult {
  console.error("[admin]", e);
  if (e.code === "23505") return { ok: false, error: "That already exists. Use a different short id or date." };
  if (e.code === "42501") return { ok: false, error: "Your account isn't allowed to change this." };
  if (e.code === "23503") return { ok: false, error: "This is still used elsewhere (e.g. by a timetable class)." };
  return { ok: false, error: "Couldn't save. Please try again." };
}

function assertTable(table: string): asserts table is TableName {
  if (!(TABLES as string[]).includes(table)) throw new Error(`Unknown table: ${table}`);
}

const idSchema = z.uuid();

/** Create (id = null) or update one row. */
export async function saveRecord(table: TableName, id: string | null, input: unknown): Promise<ActionResult> {
  assertTable(table);
  const { db } = await requireAdmin();
  const parsed = tableSchemas[table].safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  if (id !== null) {
    if (!idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };
    const { error } = await db.from(table).update(parsed.data).eq("id", id);
    if (error) return dbError(error);
    updateTag(ELLA_TAG);
    return { ok: true, id };
  }

  // New rows go to the end of their list.
  let sort: { sort?: number } = {};
  if (SORTABLE.includes(table)) {
    const { data: last } = await db.from(table).select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
    sort = { sort: ((last as { sort: number } | null)?.sort ?? 0) + 1 };
  }
  const { data, error } = await db
    .from(table)
    .insert({ ...parsed.data, ...sort })
    .select("id")
    .single();
  if (error) return dbError(error);
  updateTag(ELLA_TAG);
  return { ok: true, id: (data as { id: string }).id };
}

export async function deleteRecord(table: TableName, id: string): Promise<ActionResult> {
  assertTable(table);
  if (!idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };
  const { db } = await requireAdmin();
  const { error } = await db.from(table).delete().eq("id", id);
  if (error) return dbError(error);
  updateTag(ELLA_TAG);
  return { ok: true };
}

/** Show or hide without opening the form. */
export async function setPublished(table: TableName, id: string, published: boolean): Promise<ActionResult> {
  assertTable(table);
  if (!("published" in tableSchemas[table].shape)) return { ok: false, error: "This can't be hidden." };
  if (!idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };
  const { db } = await requireAdmin();
  const { error } = await db.from(table).update({ published: Boolean(published) }).eq("id", id);
  if (error) return dbError(error);
  updateTag(ELLA_TAG);
  return { ok: true };
}

/** Save a new order: ids from first to last. */
export async function reorderRecords(table: TableName, ids: string[]): Promise<ActionResult> {
  assertTable(table);
  if (!SORTABLE.includes(table)) return { ok: false, error: "This list can't be reordered." };
  const parsed = z.array(z.uuid()).max(500).safeParse(ids);
  if (!parsed.success) return { ok: false, error: "Unknown items." };
  const { db } = await requireAdmin();
  const results = await Promise.all(parsed.data.map((id, i) => db.from(table).update({ sort: i + 1 }).eq("id", id)));
  const failed = results.find((r) => r.error);
  if (failed?.error) return dbError(failed.error);
  updateTag(ELLA_TAG);
  return { ok: true };
}

/** One section of page text (hero, headings, intros, booking band…). */
export async function saveSection(input: unknown): Promise<ActionResult> {
  const { db } = await requireAdmin();
  const parsed = sectionSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { key, ...values } = parsed.data;
  const { error } = await db.from("page_sections").upsert({ page: "ella", key, ...values }, { onConflict: "page,key" });
  if (error) return dbError(error);
  updateTag(ELLA_TAG);
  return { ok: true };
}

/** Opening hours, price, address, lists and booking options. */
export async function saveSettings(input: unknown): Promise<ActionResult> {
  const { db } = await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { error } = await db.from("ella_settings").upsert({ id: 1, ...parsed.data });
  if (error) return dbError(error);
  updateTag(ELLA_TAG);
  return { ok: true };
}
