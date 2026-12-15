import { site } from "@/data/site";
import { waLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { WhatsAppIcon } from "@/components/ui/Icons";

/** Closing call to action, reused at the end of every page. */
export function BookingBand({
  title = "Ready to slow down?",
  message = "Hi, I found you on the Avadiya website and would like to know more about ",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <section aria-labelledby="booking-band-title" className="bg-forest text-sand">
      <Container className="flex flex-col items-start gap-8 py-16 sm:py-20 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="booking-band-title" className="text-4xl text-sand sm:text-5xl">
            {title}
          </h2>
          <p className="mt-3 text-lg text-sand/75">{site.replyTime}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button href={waLink(message)} variant="whatsapp">
            <WhatsAppIcon /> Message us on WhatsApp
          </Button>
          <Button href="/contact#inquiry" variant="outline-light">
            Send an inquiry
          </Button>
        </div>
      </Container>
    </section>
  );
}
