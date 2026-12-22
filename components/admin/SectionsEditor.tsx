"use client";

import { saveSection } from "@/app/admin/actions";
import type { CmsPage } from "@/lib/admin/schemas";
import { SingleForm } from "@/components/admin/SingleForm";
import type { Field, Values } from "@/components/admin/fields";

/** How a page section is edited: which extra fields it has, and a hint. */
export type SectionInfo = { label: string; image?: boolean; message?: string; hint?: string; introHelp?: string; alwaysShown?: boolean; /** The page only uses the heading, so the label and intro aren't offered. */ titleOnly?: boolean; /** The page doesn't show the small label. */ noLabel?: boolean };

/** Collapsible forms for a page's text sections (page_sections), top to bottom. */
export function SectionsEditor({ page, keys, info, sections }: { page: CmsPage; keys: readonly string[]; info: Record<string, SectionInfo>; sections: Values[] }) {
  return (
    <div className="space-y-5">
      {keys.map((key) => (
        <SectionForm key={key} page={page} sectionKey={key} info={info[key]} row={sections.find((s) => s.key === key) ?? {}} />
      ))}
    </div>
  );
}

export function SectionForm({ page, sectionKey, info, row, open }: { page: CmsPage; sectionKey: string; info: SectionInfo; row: Values; open?: boolean }) {
  const fields: Field[] = [
    ...(info.titleOnly || info.noLabel ? [] : ([{ name: "eyebrow", label: "Small label above", type: "text" }] as Field[])),
    { name: "title", label: "Heading", type: "text", wide: info.titleOnly },
    ...(info.titleOnly ? [] : ([{ name: "intro", label: "Intro", type: "textarea", rows: 3, help: info.introHelp }] as Field[])),
    ...(info.image
      ? ([
          { name: "image_url", label: "Photo", type: "image", folder: `${page}/sections` },
          { name: "image_alt", label: "Photo description", type: "text" },
          { name: "image_position", label: "Photo focus", type: "text", help: "Where to keep in view when cropped, e.g. 50% 40% (left→right, top→bottom)." },
        ] as Field[])
      : []),
    ...(info.message ? ([{ name: "message", label: info.message, type: "text", wide: true }] as Field[]) : []),
    ...(info.alwaysShown ? [] : ([{ name: "visible", label: "Show this section", type: "checkbox" }] as Field[])),
  ];
  const initial: Values = {
    eyebrow: row.eyebrow ?? "",
    title: row.title ?? "",
    intro: row.intro ?? "",
    image_url: row.image_url ?? "",
    image_alt: row.image_alt ?? "",
    image_position: row.image_position ?? "",
    message: row.message ?? "",
    visible: row.visible ?? true,
  };
  return (
    <details open={open} className="group rounded-2xl bg-white ring-1 ring-forest/10 open:ring-forest/25">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-2 font-medium text-forest [&::-webkit-details-marker]:hidden">
        <span>
          {info.label}
          {initial.visible === false && <span className="ml-2 rounded-full bg-stone px-2 py-0.5 text-xs font-normal text-muted">Hidden</span>}
          <span className="block text-sm font-normal text-muted">{String(initial.title)}</span>
        </span>
        <span aria-hidden className="text-clay transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="border-t border-forest/10">
        <SingleForm description={info.hint} initial={initial} extra={{ key: sectionKey }} save={(v) => saveSection(page, v)} fields={fields} />
      </div>
    </details>
  );
}
