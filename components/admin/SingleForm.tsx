"use client";

import { useState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/app/admin/ella/actions";
import { FieldInput, type Field, type Values } from "@/components/admin/fields";

/** One form, one Save button: used for page text sections and page settings. */
export function SingleForm({
  title,
  description,
  fields,
  initial,
  save,
  extra,
}: {
  title?: ReactNode;
  description?: ReactNode;
  fields: Field[];
  initial: Values;
  save: (values: Values) => Promise<ActionResult>;
  /** Sent with every save but not shown, e.g. the section key. */
  extra?: Values;
}) {
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  return (
    <form
      className="rounded-2xl bg-white p-5 ring-1 ring-forest/10 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await save({ ...values, ...extra });
          if (r.ok) {
            setErrors({});
            setNotice({ kind: "ok", text: "Saved. It’s live on the site." });
          } else {
            setErrors(r.fields ?? {});
            setNotice({ kind: "error", text: r.error });
          }
        });
      }}
    >
      {title && <h3 className="font-sans text-lg font-semibold text-forest">{title}</h3>}
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className={`grid gap-4 sm:grid-cols-2 ${title || description ? "mt-4" : ""}`}>
        {fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={(v) => setValues((x) => ({ ...x, [f.name]: v }))} />
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-forest px-6 text-sm font-medium text-sand hover:bg-forest-deep disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        {dirty && !pending && <span className="text-sm text-muted">Unsaved changes</span>}
        {notice && (
          <span role="status" className={`text-sm ${notice.kind === "ok" ? "text-moss" : "text-clay-dark"}`}>
            {notice.text}
          </span>
        )}
      </div>
    </form>
  );
}
