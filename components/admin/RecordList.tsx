"use client";

import { useState, useTransition, type ReactNode } from "react";
import { deleteRecord, reorderRecords, saveRecord, setPublished, type ActionResult } from "@/app/admin/actions";
import type { TableName } from "@/lib/admin/schemas";
import { FieldInput, type Field, type Values } from "@/components/admin/fields";

export type Row = Values & { id: string; published?: boolean };

/**
 * A list of rows from one table: add, edit, delete, show/hide and reorder.
 * `fixed` values (e.g. { page: "ella", list_key: "quick_facts" }) are sent with every save.
 */
export function RecordList({
  table,
  rows,
  fields,
  blank,
  fixed = {},
  summary,
  addLabel = "Add",
  emptyText = "Nothing here yet.",
  sortable = true,
  deleteWarning,
}: {
  table: TableName;
  rows: Row[];
  fields: Field[];
  /** Values for a new row. */
  blank: Values;
  fixed?: Values;
  summary: (row: Row) => { title: ReactNode; detail?: ReactNode; thumb?: string };
  addLabel?: string;
  emptyText?: string;
  sortable?: boolean;
  deleteWarning?: string;
}) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const run = (fn: () => Promise<ActionResult>, okText: string) =>
    start(async () => {
      const r = await fn();
      setNotice(r.ok ? { kind: "ok", text: okText } : { kind: "error", text: r.error });
    });

  const move = (i: number, d: -1 | 1) => {
    const ids = rows.map((r) => r.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    run(() => reorderRecords(table, ids), "Order saved.");
  };

  return (
    <div>
      {notice && (
        <p role="status" className={`mb-4 rounded-xl px-4 py-2.5 text-sm ${notice.kind === "ok" ? "bg-moss/10 text-moss" : "bg-clay/10 text-clay-dark"}`}>
          {notice.text}
        </p>
      )}

      {rows.length === 0 && editing !== "new" && <p className="rounded-2xl border border-dashed border-forest/20 p-6 text-center text-muted">{emptyText}</p>}

      <ul className="space-y-3">
        {rows.map((row, i) => {
          const s = summary(row);
          const hidden = row.published === false;
          return (
            <li key={row.id} className={`rounded-2xl bg-white ring-1 ring-forest/10 ${hidden ? "opacity-70" : ""}`}>
              <div className="flex flex-wrap items-center gap-3 p-4">
                {s.thumb !== undefined && (
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-stone">
                    {/* eslint-disable-next-line @next/next/no-img-element -- tiny admin thumbnail */}
                    {s.thumb && <img src={s.thumb} alt="" className="size-full object-cover" />}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink">
                    {s.title}
                    {hidden && <span className="ml-2 rounded-full bg-stone px-2 py-0.5 text-xs font-normal text-muted">Hidden</span>}
                  </p>
                  {s.detail && <p className="truncate text-sm text-muted">{s.detail}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {sortable && (
                    <>
                      <IconBtn label="Move up" disabled={pending || i === 0} onClick={() => move(i, -1)}>
                        ↑
                      </IconBtn>
                      <IconBtn label="Move down" disabled={pending || i === rows.length - 1} onClick={() => move(i, 1)}>
                        ↓
                      </IconBtn>
                    </>
                  )}
                  {"published" in row && (
                    <SmallBtn disabled={pending} onClick={() => run(() => setPublished(table, row.id, hidden), hidden ? "Now showing on the site." : "Hidden from the site.")}>
                      {hidden ? "Show" : "Hide"}
                    </SmallBtn>
                  )}
                  <SmallBtn onClick={() => setEditing(editing === row.id ? null : row.id)}>{editing === row.id ? "Close" : "Edit"}</SmallBtn>
                  <SmallBtn
                    danger
                    disabled={pending}
                    onClick={() => {
                      if (confirm(`Delete “${typeof s.title === "string" ? s.title : "this item"}”?${deleteWarning ? `\n\n${deleteWarning}` : ""}`))
                        run(() => deleteRecord(table, row.id), "Deleted.");
                    }}
                  >
                    Delete
                  </SmallBtn>
                </div>
              </div>
              {editing === row.id && (
                <RecordForm
                  table={table}
                  id={row.id}
                  initial={row}
                  fields={fields}
                  fixed={fixed}
                  onDone={(text) => {
                    setEditing(null);
                    setNotice({ kind: "ok", text });
                  }}
                  onCancel={() => setEditing(null)}
                />
              )}
            </li>
          );
        })}
      </ul>

      {editing === "new" ? (
        <div className="mt-3 rounded-2xl bg-white ring-2 ring-forest/30">
          <p className="px-5 pt-4 font-medium text-forest">{addLabel}</p>
          <RecordForm
            table={table}
            id={null}
            initial={blank}
            fields={fields}
            fixed={fixed}
            onDone={(text) => {
              setEditing(null);
              setNotice({ kind: "ok", text });
            }}
            onCancel={() => setEditing(null)}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setEditing("new")} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-medium text-sand hover:bg-forest-deep">
          + {addLabel}
        </button>
      )}
    </div>
  );
}

function RecordForm({
  table,
  id,
  initial,
  fields,
  fixed,
  onDone,
  onCancel,
}: {
  table: TableName;
  id: string | null;
  initial: Values;
  fields: Field[];
  fixed: Values;
  onDone: (text: string) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<Values>(() => pick(initial, fields));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [pending, start] = useTransition();

  // `initial` first: columns this form doesn't show (e.g. photo size) keep their value. The server drops unknown keys.
  const submit = () =>
    start(async () => {
      const r = await saveRecord(table, id, { ...initial, ...values, ...fixed });
      if (r.ok) onDone(id ? "Saved. It’s live on the site." : "Added. It’s live on the site.");
      else {
        setErrors(r.fields ?? {});
        setFormError(r.error);
      }
    });

  return (
    <form
      className="border-t border-forest/10 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={(v) => setValues((x) => ({ ...x, [f.name]: v }))} />
        ))}
      </div>
      {formError && (
        <p role="alert" className="mt-4 text-sm font-medium text-clay-dark">
          {formError}
        </p>
      )}
      <div className="mt-5 flex gap-2">
        <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-forest px-6 text-sm font-medium text-sand hover:bg-forest-deep disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="min-h-11 rounded-full border border-forest/20 px-5 text-sm font-medium text-forest">
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Only the form's own fields (plus `published`, which the form also edits). */
function pick(row: Values, fields: Field[]): Values {
  const out: Values = {};
  for (const f of fields) out[f.name] = row[f.name] ?? (f.type === "checkbox" ? false : f.type === "days" || f.type === "lines" ? [] : "");
  return out;
}

function SmallBtn({ children, onClick, disabled, danger }: { children: ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-9 rounded-full border px-3.5 text-sm font-medium disabled:opacity-50 ${danger ? "border-clay/30 text-clay-dark hover:bg-clay/10" : "border-forest/20 text-forest hover:bg-stone"}`}
    >
      {children}
    </button>
  );
}

function IconBtn({ children, label, onClick, disabled }: { children: ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="size-9 rounded-full border border-forest/20 text-forest hover:bg-stone disabled:opacity-30">
      {children}
    </button>
  );
}
