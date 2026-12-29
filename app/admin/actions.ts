"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import { TIMETABLE_COLUMNS, timetableClash, type SavedTimetableEntry, type TimetableEntry } from "@/lib/admin/timetable";
import {
  CMS_PAGES,
  SORTABLE,
  TABLES,
  sectionKeys,
  sectionSchema,
  settingsSchemas,
  settingsTables,
  tableSchemas,
  tagsFor,
  type CmsPage,
  type TableName,
} from "@/lib/admin/schemas";

/* Save / delete / show-hide / reorder for every CMS page. Each call checks the admin login;
   Row Level Security checks it again in the database. The public pages read Supabase on every
   visit (lib/cms/*), so a save is live straight away. updateTag(page) refreshes the open admin
   page with the saved data. */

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
  if (e.code === "23503") return { ok: false, error: "This is still used elsewhere (e.g. by a timetable class, a date or recorded gifts). Hide it instead." };
  if (e.code === "23514") return { ok: false, error: "Some values aren't allowed. Check the dates and numbers." };
  return { ok: false, error: "Couldn't save. Please try again." };
}

function assertTable(table: string): asserts table is TableName {
  if (!(TABLES as string[]).includes(table)) throw new Error(`Unknown table: ${table}`);
}
function assertPage(page: string): asserts page is CmsPage {
  if (!(CMS_PAGES as readonly string[]).includes(page)) throw new Error(`Unknown page: ${page}`);
}

const refresh = (pages: readonly CmsPage[]) => pages.forEach((p) => updateTag(p));
const idSchema = z.uuid();

/** Create (id = null) or update one row. */
export async function saveRecord(table: TableName, id: string | null, input: unknown): Promise<ActionResult> {
  assertTable(table);
  const { db } = await requireAdmin();
  const parsed = tableSchemas[table].safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };

  if (table === "class_sessions") {
    const { data: saved, error } = await db.from("class_sessions").select(TIMETABLE_COLUMNS);
    if (error) return dbError(error);
    const clash = timetableClash(parsed.data as TimetableEntry, id, saved as SavedTimetableEntry[]);
    if (clash) return { ok: false, error: clash, fields: { start_time: "This time slot is taken on one or more of these days." } };
  }

  if (id !== null) {
    const { data: saved, error } = await db.from(table).update(parsed.data).eq("id", id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!saved) return { ok: false, error: "This item no longer exists. Reload the page." };
    refresh(tagsFor(table));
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
  refresh(tagsFor(table));
  return { ok: true, id: (data as { id: string }).id };
}

export async function deleteRecord(table: TableName, id: string): Promise<ActionResult> {
  assertTable(table);
  if (!idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };
  const { db } = await requireAdmin();
  const { error } = await db.from(table).delete().eq("id", id);
  if (error) return dbError(error);
  refresh(tagsFor(table));
  return { ok: true };
}

/** Show or hide without opening the form. */
export async function setPublished(table: TableName, id: string, published: boolean): Promise<ActionResult> {
  assertTable(table);
  if (!("published" in tableSchemas[table].shape)) return { ok: false, error: "This can't be hidden." };
  if (!idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };
  const { db } = await requireAdmin();
  // Another class may have taken the time slot while this one was hidden.
  if (table === "class_sessions" && published) {
    const { data, error } = await db.from("class_sessions").select(TIMETABLE_COLUMNS);
    if (error) return dbError(error);
    const saved = data as SavedTimetableEntry[];
    const entry = saved.find((s) => s.id === id);
    const clash = entry && timetableClash({ ...entry, published: true }, id, saved);
    if (clash) return { ok: false, error: clash };
  }
  const { error } = await db.from(table).update({ published: Boolean(published) }).eq("id", id);
  if (error) return dbError(error);
  refresh(tagsFor(table));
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
  refresh(tagsFor(table));
  return { ok: true };
}

/** One section of page text (hero, headings, intros, closing band…). */
export async function saveSection(page: CmsPage, input: unknown): Promise<ActionResult> {
  assertPage(page);
  const { db } = await requireAdmin();
  const parsed = sectionSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { key, ...values } = parsed.data;
  if (!sectionKeys[page].includes(key)) return { ok: false, error: "Unknown section." };
  const { error } = await db.from("page_sections").upsert({ page, key, ...values }, { onConflict: "page,key" });
  if (error) return dbError(error);
  updateTag(page);
  return { ok: true };
}

/** The page's single settings row (hours, prices, lists, terms, SEO…). */
export async function saveSettings(page: CmsPage, input: unknown): Promise<ActionResult> {
  assertPage(page);
  const { db } = await requireAdmin();
  const parsed = settingsSchemas[page].safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { error } = await db.from(settingsTables[page]).upsert({ id: 1, ...parsed.data });
  if (error) return dbError(error);
  updateTag(page);
  return { ok: true };
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

/** Upload an admin photo to Supabase Storage on the server. */
export async function uploadMedia(formData: FormData): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const { db } = await requireAdmin();
  const file = formData.get("file");
  const rawFolder = formData.get("folder");

  if (!(file instanceof File)) return { ok: false, error: "Choose a photo to upload." };
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { ok: false, error: "Use a JPG, PNG or WebP photo. iPhone HEIC photos: export as JPG first." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "This photo is over 10 MB. Please use a smaller one." };
  }

  const folder = typeof rawFolder === "string" ? rawFolder.replace(/^\/+|\/+$/g, "") : "uploads";
  if (!/^[a-z0-9/_-]+$/i.test(folder)) return { ok: false, error: "Invalid upload folder." };

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const storage = db.storage.from(MEDIA_BUCKET);
  const { error } = await storage.upload(path, file, { cacheControl: "31536000", contentType: file.type });
  if (error) {
    console.error("[admin] uploadMedia", error);
    return { ok: false, error: "Upload failed. Check your connection and try again." };
  }
  return { ok: true, url: storage.getPublicUrl(path).data.publicUrl };
}
