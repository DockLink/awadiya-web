import Image from "next/image";
import river from "@/public/images/home/interlude.jpg";
import { Container } from "@/components/ui/Section";

/** Full-bleed breathing space between sections. */
export function Interlude() {
  return (
    <section aria-label="The river at Avadiya" className="relative isolate flex min-h-[70vh] items-center overflow-hidden bg-forest-deep text-white md:min-h-[85vh]">
      <div className="absolute inset-0 -z-20">
        <Image src={river} alt="The jungle river beside the Avadiya retreat, framed by tall trees" fill placeholder="blur" sizes="100vw" className="drift object-cover object-[50%_85%]" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/50 via-black/35 to-black/55" />
      <Container className="reveal py-24 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-white/75">Avadiya · Maligawila</p>
        <blockquote className="mx-auto mt-6 max-w-4xl font-serif text-4xl leading-[1.12] text-white sm:text-6xl lg:text-7xl">
          A jungle sanctuary where only nature sets the time and pace.
        </blockquote>
        <p className="mx-auto mt-6 max-w-lg text-lg text-white/80">Be held by nature. Return to your quiet centre.</p>
      </Container>
    </section>
  );
}
