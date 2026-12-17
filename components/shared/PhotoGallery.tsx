"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Close } from "@/components/ui/Icons";
import { placeholderFor, type ImageSrc } from "@/lib/cms/ella-types";

const keyOf = (src: ImageSrc) => (typeof src === "string" ? src : src.src);

/** `span` sets the tile size in the bento layout, e.g. "col-span-2 row-span-2". */
export type Photo = { src: ImageSrc; alt: string; caption?: string; span?: string };

/**
 * Photo grid that opens a full-screen viewer (native <dialog>).
 * Keyboard: arrows to move, Esc to close. Touch: swipe left/right.
 */
export function PhotoGallery({
  photos,
  layout = "masonry",
  dense = false,
}: {
  photos: Photo[];
  layout?: "masonry" | "bento";
  /** Masonry only: 2 / 3 / 4 columns (phone / tablet / desktop) instead of 2 / 3. */
  dense?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setIndex((i) => {
        if (i !== null) triggerRefs.current[i]?.focus();
        return null;
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    dialog.addEventListener("close", onClose);
    dialog.addEventListener("keydown", onKey);
    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("keydown", onKey);
    };
  }, [step]);

  const current = index !== null ? photos[index] : null;
  const gridCls =
    layout === "bento"
      ? "grid grid-flow-dense auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:gap-4 lg:grid-cols-4"
      : `columns-2 gap-3 sm:gap-4 ${dense ? "sm:columns-3 lg:columns-4" : "lg:columns-3"} [&>li]:mb-3 sm:[&>li]:mb-4`;

  return (
    <>
      <ul className={gridCls}>
        {photos.map((p, i) => {
          const tall = typeof p.src !== "string" && p.src.height > p.src.width;
          const bento = layout === "bento" ? (p.span ?? (i === 0 ? "col-span-2 row-span-2" : tall ? "row-span-2" : "")) : "break-inside-avoid";
          return (
            <li key={keyOf(p.src)} className={`reveal ${bento}`}>
              <button
                ref={(el) => {
                  triggerRefs.current[i] = el;
                }}
                type="button"
                onClick={() => open(i)}
                aria-label={`Open photo: ${p.alt}`}
                className={`group relative block w-full overflow-hidden rounded-2xl bg-stone ${layout === "bento" ? "h-full" : ""}`}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  placeholder={placeholderFor(p.src)}
                  sizes={dense ? "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" : "(min-width: 1024px) 33vw, 50vw"}
                  className={`w-full transition-transform duration-700 ease-out group-hover:scale-[1.04] ${layout === "bento" ? "absolute inset-0 h-full object-cover" : "h-auto"}`}
                  {...(layout === "bento" ? { fill: true } : typeof p.src === "string" ? { width: 1200, height: 900 } : {})}
                />
                {p.caption && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-10 text-left text-sm font-medium text-white">
                    {p.caption}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Photo viewer"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {current && index !== null && (
          <div
            className="relative flex size-full items-center justify-center"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <figure className="relative h-[80dvh] w-[92vw]">
              <Image key={keyOf(current.src)} src={current.src} alt={current.alt} fill sizes="92vw" className="object-contain" />
            </figure>
            <p className="absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm tabular-nums">
              {index + 1} / {photos.length}
            </p>
            <button type="button" onClick={close} aria-label="Close" autoFocus className="absolute right-3 top-3 inline-flex size-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <Close />
            </button>
            {photos.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex">
                  <ArrowRight className="size-5 rotate-180" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex">
                  <ArrowRight className="size-5" />
                </button>
              </>
            )}
            <p className="absolute inset-x-0 bottom-4 px-6 text-center text-sm text-white/80">{current.caption ?? current.alt}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
