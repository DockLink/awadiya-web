import type { Metadata } from "next";
import { site } from "@/data/site";
import { galleryVideos } from "@/data/gallery";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Section";
import { Instagram } from "@/components/ui/Icons";
import { GalleryBrowser } from "@/components/gallery/GalleryBrowser";
import { VideoFacade } from "@/components/gallery/VideoFacade";
import { BookingBand } from "@/components/BookingBand";

export const metadata: Metadata = {
  title: { absolute: "Gallery — Yoga in Ella & Jungle Retreats | Avadiya" },
  description:
    "Photos from the open-air shala at 1 World Yoga Ella and the Avadiya jungle retreat: yoga, kirtan, sound journeys, river, garden and food.",
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: "Gallery | Avadiya",
    images: [{ url: "/images/home/og-home.jpg", width: 1200, height: 630, alt: "A class resting in the open-air shala at 1 World Yoga, Ella" }],
  },
};

const handle = site.social.instagram.replace(/\/$/, "").split("/").pop();

export default function Page() {
  return (
    <>
      <section aria-labelledby="page-title" className="pb-16 pt-32 sm:pb-24 sm:pt-40">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Gallery</Eyebrow>
            <h1 id="page-title" className="mt-3 text-5xl leading-[1.03] sm:text-6xl lg:text-7xl">
              Life at <em className="font-normal italic text-clay">Avadiya</em>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
              Real people, real places: the open-air shala in Ella and our jungle retreat in Maligawila. Tap any photo to
              see it full screen.
            </p>
          </div>
          <div className="mt-10">
            <GalleryBrowser />
          </div>
        </Container>
      </section>

      {galleryVideos.length > 0 && (
        <section aria-labelledby="video-title" className="bg-stone/60 py-20 sm:py-24">
          <Container>
            <SectionHeading id="video-title" eyebrow="Watch" title="A few moments in motion" />
            <div className={`mt-10 grid gap-6 ${galleryVideos.length > 1 ? "md:grid-cols-2" : "max-w-4xl"}`}>
              {galleryVideos.map((v) => (
                <VideoFacade key={v.youtubeId} {...v} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <section aria-labelledby="ig-title" className="border-t border-forest/10 py-16 sm:py-20">
        <Container className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 id="ig-title" className="text-3xl sm:text-4xl">
              More on Instagram
            </h2>
            <p className="mt-2 text-muted">New photos, retreat dates and daily life at the shala{handle ? `, @${handle}` : ""}.</p>
          </div>
          <Button href={site.social.instagram} variant="outline">
            <Instagram className="size-5" /> Follow {handle ? `@${handle}` : "us"}
          </Button>
        </Container>
      </section>

      <BookingBand title="Want to be in the next photo?" message="Hi, I saw your gallery on the Avadiya website and would like to know more about " />
    </>
  );
}

