import { BookingBand } from "@/components/BookingBand";
import { Container, Eyebrow } from "@/components/ui/Section";

/** Temporary page body so every menu link works while the full page is built. */
export function ComingSoon({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <>
      <section className="pb-20 pt-36 sm:pb-28 sm:pt-44">
        <Container className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-4 text-5xl leading-[1.05] sm:text-6xl">{title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">{text}</p>
        </Container>
      </section>
      <BookingBand />
    </>
  );
}
