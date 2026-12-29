"use client";

import Image from "next/image";
import { useId, useRef, useState, type ReactNode } from "react";
import { uploadMedia } from "@/app/admin/actions";
import { DAYS } from "@/lib/cms/ella-types";

export type Values = Record<string, unknown>;

export type Field =
  | { name: string; label: string; type: "text" | "textarea" | "url"; help?: string; placeholder?: string; rows?: number; wide?: boolean; /** Textarea only: stops typing at this length and shows a counter. */ maxLength?: number }
  | { name: string; label: string; type: "number"; help?: string; min?: number; max?: number; placeholder?: string }
  | { name: string; label: string; type: "date" | "time"; help?: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; help?: string; empty?: string }
  | { name: string; label: string; type: "days"; help?: string }
  | { name: string; label: string; type: "checkbox"; help?: string }
  /** A list of short lines, edited one per line. */
  | { name: string; label: string; type: "lines"; help?: string; rows?: number }
  /** Upload to Supabase Storage. `folder` groups files, e.g. "ella/styles". */
  | { name: string; label: string; type: "image"; folder: string; help?: string };

export const inputCls =
  "mt-1.5 block w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/50 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 aria-[invalid=true]:border-clay";

function Wrap({ label, help, error, children, htmlFor, wide }: { label: string; help?: string; error?: string; children: ReactNode; htmlFor?: string; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-forest">
        {label}
      </label>
      {children}
      {help && !error && <p className="mt-1 text-xs text-muted">{help}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-clay-dark">
          {error}
        </p>
      )}
    </div>
  );
}

export function FieldInput({ field, value, onChange, error }: { field: Field; value: unknown; onChange: (v: unknown) => void; error?: string }) {
  const id = useId();
  const invalid = error ? true : undefined;
  const str = value === null || value === undefined ? "" : String(value);

  switch (field.type) {
    case "text":
    case "url":
      return (
        <Wrap label={field.label} help={field.help} error={error} htmlFor={id} wide={field.wide}>
          <input id={id} type={field.type === "url" ? "url" : "text"} value={str} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} className={inputCls} />
        </Wrap>
      );
    case "textarea":
      return (
        <Wrap label={field.label} help={field.help} error={error} htmlFor={id} wide>
          <textarea id={id} rows={field.rows ?? 3} maxLength={field.maxLength} value={str} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} className={inputCls} />
          {field.maxLength !== undefined && (
            <p className={`mt-1 text-right text-xs tabular-nums ${str.length > field.maxLength ? "font-medium text-clay-dark" : "text-muted"}`}>
              {str.length} / {field.maxLength} characters
            </p>
          )}
        </Wrap>
      );
    case "number":
      return (
        <Wrap label={field.label} help={field.help} error={error} htmlFor={id}>
          <input id={id} type="number" inputMode="numeric" min={field.min} max={field.max} value={str} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} onWheel={(e) => e.currentTarget.blur()} aria-invalid={invalid} className={inputCls} />
        </Wrap>
      );
    case "date":
    case "time":
      return (
        <Wrap label={field.label} help={field.help} error={error} htmlFor={id}>
          <input id={id} type={field.type} value={str} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} className={inputCls} />
        </Wrap>
      );
    case "select":
      return (
        <Wrap label={field.label} help={field.help} error={error} htmlFor={id}>
          <select id={id} value={str} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} className={inputCls}>
            {field.empty !== undefined && <option value="">{field.empty}</option>}
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Wrap>
      );
    case "checkbox":
      return (
        <div className="flex items-start gap-3 sm:col-span-2">
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 accent-forest" />
          <label htmlFor={id} className="text-sm">
            <span className="font-medium text-forest">{field.label}</span>
            {field.help && <span className="block text-xs text-muted">{field.help}</span>}
          </label>
        </div>
      );
    case "days": {
      const days = Array.isArray(value) ? (value as string[]) : [];
      const toggle = (d: string) => onChange(DAYS.filter((x) => (x === d ? !days.includes(d) : days.includes(x))));
      return (
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-medium text-forest">{field.label}</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {DAYS.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={days.includes(d)}
                onClick={() => toggle(d)}
                className="min-h-10 min-w-12 rounded-full border border-forest/20 px-3 text-sm font-medium text-forest aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-sand"
              >
                {d}
              </button>
            ))}
            <button type="button" onClick={() => onChange([...DAYS])} className="min-h-10 px-2 text-sm text-clay underline-offset-2 hover:underline">
              Every day
            </button>
          </div>
          {error && <p className="mt-1 text-xs font-medium text-clay-dark">{error}</p>}
        </fieldset>
      );
    }
    case "lines": {
      const lines = Array.isArray(value) ? (value as string[]).join("\n") : str;
      return (
        <Wrap label={field.label} help={field.help ?? "One per line."} error={error} htmlFor={id} wide>
          <textarea id={id} rows={field.rows ?? 4} value={lines} onChange={(e) => onChange(e.target.value.split("\n"))} aria-invalid={invalid} className={inputCls} />
        </Wrap>
      );
    }
    case "image":
      return <ImageInput field={field} value={str} onChange={onChange} error={error} />;
  }
}

const MAX_MB = 10;
const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Upload a photo to Supabase Storage and keep its public URL. */
function ImageInput({ field, value, onChange, error }: { field: Extract<Field, { type: "image" }>; value: string; onChange: (v: unknown) => void; error?: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string>();

  async function upload(file: File) {
    setUploadError(undefined);
    if (!ACCEPT.includes(file.type)) return setUploadError("Use a JPG, PNG or WebP photo. iPhone HEIC photos: export as JPG first.");
    if (file.size > MAX_MB * 1024 * 1024) return setUploadError(`This photo is over ${MAX_MB} MB. Please use a smaller one.`);
    setBusy(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("folder", field.folder);
      const res = await uploadMedia(formData);
      if (!res.ok) {
        setUploadError(res.error);
        return;
      }
      onChange(res.url);
    } catch (e) {
      console.error(e);
      setUploadError("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="sm:col-span-2">
      <p className="text-sm font-medium text-forest">{field.label}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-stone ring-1 ring-forest/10">
          {value ? <Image src={value} alt="" fill sizes="96px" className="object-cover" /> : <span className="flex size-full items-center justify-center text-xs text-muted">No photo</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept={ACCEPT.join(",")} className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="min-h-10 rounded-full bg-forest px-4 text-sm font-medium text-sand disabled:opacity-60">
            {busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="min-h-10 rounded-full border border-forest/20 px-4 text-sm font-medium text-forest">
              Remove
            </button>
          )}
        </div>
      </div>
      {field.help && !(error || uploadError) && <p className="mt-1 text-xs text-muted">{field.help}</p>}
      {(error || uploadError) && <p role="alert" className="mt-1 text-xs font-medium text-clay-dark">{uploadError ?? error}</p>}
    </div>
  );
}
