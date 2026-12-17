"use client";

import Image from "next/image";
import { useState } from "react";
import { MapPin } from "@/components/ui/Icons";
import { placeholderFor, type ImageSrc } from "@/lib/cms/ella-types";

/**
 * Shows a photo with a "Show map" button; the Google Maps embed only loads after a tap.
 * Keeps the page fast and sets no Google cookies unless the visitor asks for the map.
 */
export function MapFacade({ query, title, image, imageAlt }: { query: string; title: string; image: ImageSrc; imageAlt: string }) {
  const [open, setOpen] = useState(false);
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone ring-1 ring-forest/10 sm:aspect-[16/10]">
      {open ? (
        <iframe src={src} title={title} className="absolute inset-0 size-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <>
          <Image src={image} alt={imageAlt} fill placeholder={placeholderFor(image)} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-forest-deep/45" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="absolute inset-0 m-auto inline-flex h-12 w-fit items-center gap-2 rounded-full bg-sand px-6 font-medium text-forest shadow-lg transition-colors hover:bg-white"
          >
            <MapPin className="size-5" /> Show map
          </button>
          <p className="absolute inset-x-0 bottom-3 text-center text-xs text-white/80">Loads Google Maps</p>
        </>
      )}
    </div>
  );
}
