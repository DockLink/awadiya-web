"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gallery, galleryCategories, type GalleryItem } from "@/data/gallery";
import { PhotoGallery } from "@/components/shared/PhotoGallery";

type Filter = (typeof galleryCategories)[number]["id"];
const isFilter = (v: string | null): v is Filter => galleryCategories.some((c) => c.id === v);

/** Mix categories in the "All" view so the grid doesn't come in blocks. */
function interleave(items: GalleryItem[]) {
  const groups = new Map<string, GalleryItem[]>();
  for (const it of items) groups.set(it.category, [...(groups.get(it.category) ?? []), it]);
  const lists = [...groups.values()];
  const out: GalleryItem[] = [];
  for (let i = 0; out.length < items.length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

const all = interleave(gallery);

/**
 * Filter chips + photo grid. The full grid is server-rendered ("All"); the filter
 * is read from and written to `?c=` so a filtered view can be shared.
 */
export function GalleryBrowser() {
  const [filter, setFilter] = useState<Filter>("all");
  const rowRef = useRef<HTMLDivElement>(null);

  // Keep the selected chip visible in the horizontally scrolling row (phones).
  useEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (row && chip && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
    }
  }, [filter]);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    // Sync from the URL once on load (not available during static rendering).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isFilter(c)) setFilter(c);
  }, []);

  const choose = (id: Filter) => {
    setFilter(id);
    const url = new URL(window.location.href);
    if (id === "all") url.searchParams.delete("c");
    else url.searchParams.set("c", id);
    window.history.replaceState(null, "", url);
  };

  const photos = useMemo(() => (filter === "all" ? all : gallery.filter((g) => g.category === filter)), [filter]);
  const counts = useMemo(() => Object.fromEntries(galleryCategories.map((c) => [c.id, c.id === "all" ? gallery.length : gallery.filter((g) => g.category === c.id).length])), []);

  return (
    <>
      <div ref={rowRef} role="group" aria-label="Filter photos" className="relative no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {galleryCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter === c.id}
            onClick={() => choose(c.id)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-forest/15 px-5 text-sm text-forest transition-colors hover:border-forest/40 aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-sand"
          >
            {c.label}
            <span className="text-xs opacity-60">{counts[c.id]}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {photos.length} photos
      </p>
      <div className="mt-8">
        <PhotoGallery key={filter} photos={photos} dense />
      </div>
    </>
  );
}
