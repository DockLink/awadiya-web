import Image from "next/image";
import portrait from "@/public/images/home/christina.jpg";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/Section";

export function MeetHost() {
  return (
    <section aria-labelledby="host-title" className="pb-20 pt-4 sm:pb-28 sm:pt-8">
      <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="reveal relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-2xl md:mx-0">
          <Image src={portrait} alt="Christina, lead yoga teacher at 1 World Yoga and Avadiya, in a triangle pose in the open-air shala" fill placeholder="blur" sizes="(min-width: 768px) 40vw, 90vw" className="object-cover object-[50%_55%]" />
        </div>
        <div>
          <Eyebrow>Meet your teacher</Eyebrow>
          <h2 id="host-title" className="mt-3 text-4xl leading-[1.08] sm:text-5xl">
            Hello, I&rsquo;m Christina
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            <p>
              I lead the yoga and wellness programmes at 1 World Yoga in Ella and at our Avadiya retreat, guiding daily
              classes, retreats and immersive experiences.
            </p>
            <p>
              What began as hosting travellers and yoga practitioners in Sri Lanka grew into a much-loved space in Ella,
              and now into Avadiya: a place to awaken, held by nature.
            </p>
          </div>
          <Button href="/our-story" variant="outline" className="mt-8">
            Read our story
          </Button>
        </div>
      </Container>
    </section>
  );
}
