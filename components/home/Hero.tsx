import Image from "next/image";
import Link from "next/link";
import hero from "@/public/images/home/hero.jpg";
import { site } from "@/data/site";
import { getUpcomingRetreats } from "@/lib/retreats";
import { formatDateRange, formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { ArrowRight } from "@/components/ui/Icons";

export async function Hero() {
  const [next] = await getUpcomingRetreats(1);

  return (
    <section
      data-hero
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-forest-deep text-white"
    >
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <Image
          src={hero}
          alt="A group resting in savasana under the thatched roof of the open-air shala at 1 World Yoga, Ella"
          fill
          preload
          placeholder="blur"
          sizes="100vw"
          className="kenburns object-cover object-[50%_40%]"
        />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/40" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/55 via-black/10 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/55 to-transparent" />

      <Container className="pb-16 pt-36 sm:pb-20 lg:pb-24">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div className="hero-in max-w-4xl">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-white/80">{site.tagline}</p>
            <h1 id="hero-title" className="mt-5 text-[2.75rem] leading-[1.03] text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.35)] sm:text-6xl lg:text-[4.6rem]">
              Yoga in the hills of Ella.
              <br className="hidden sm:block" /> <em className="font-normal italic text-[#f3e3c8]">Stillness in the mountain mist.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">
              Daily classes at 1 World Yoga in Ella and off-grid retreats at Avadiya, Sri Lanka.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href="/ella-yoga-classes">Join a class in Ella</Button>
              <Button href="/retreats" variant="outline-light" className="backdrop-blur-sm">
                Book a retreat at Avadiya
              </Button>
            </div>
          </div>

          {next && (
            <Link
              href="/retreats"
              className="group hidden w-72 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition-colors hover:bg-white/15 lg:block"
            >
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-white/70">Next retreat</p>
              <p className="mt-2 font-serif text-3xl leading-tight">{formatDateRange(next.start, next.end)}</p>
              <p className="mt-1 text-sm text-white/80">
                {next.name} · {formatPrice(next.price, next.currency)} {next.priceNote}
              </p>
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#f3e3c8]">
                See dates <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </p>
            </Link>
          )}
        </div>
      </Container>

      <div aria-hidden className="absolute bottom-6 left-1/2 hidden h-10 w-px -translate-x-1/2 overflow-hidden bg-white/20 md:block">
        <span className="block h-1/2 w-full animate-[scrollcue_2s_ease-in-out_infinite] bg-white/80 motion-reduce:animate-none" />
      </div>
    </section>
  );
}
