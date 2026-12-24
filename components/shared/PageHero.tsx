import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Section";
import { placeholderFor, type ImageSrc } from "@/lib/cms/ella-types";

/** Photo header for inner pages. Shorter than the home hero; keeps the transparent header. */
export function PageHero({
  image,
  alt,
  eyebrow,
  title,
  intro,
  actions,
  aside,
  position = "50% 50%",
  short = false,
}: {
  /** Optional: without a photo the hero is a plain dark band. */
  image?: ImageSrc | null;
  alt: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  position?: string;
  /** Lower hero for utility pages like Contact. */
  short?: boolean;
}) {
  return (
    <section data-hero aria-labelledby="page-title" className={`relative isolate flex items-end overflow-hidden bg-forest-deep text-white ${short ? "min-h-[56svh] md:min-h-[52vh]" : "min-h-[78svh] md:min-h-[72vh]"}`}>
      {image && (
        <div className="absolute inset-0 -z-20 overflow-hidden">
          <Image src={image} alt={alt} fill preload placeholder={placeholderFor(image)} sizes="100vw" className="kenburns object-cover" style={{ objectPosition: position }} />
        </div>
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/30 to-black/35" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/50 via-black/10 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/50 to-transparent" />

      <Container className={`pt-36 ${short ? "pb-24 sm:pb-32" : "pb-14 sm:pb-16"}`}>
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div className="hero-in max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-white/80">{eyebrow}</p>
            <h1 id="page-title" className="mt-4 text-5xl leading-[1.03] text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.35)] sm:text-6xl lg:text-7xl">
              {title}
            </h1>
            {intro && <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">{intro}</p>}
            {actions && <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>}
          </div>
          {aside}
        </div>
      </Container>
    </section>
  );
}
