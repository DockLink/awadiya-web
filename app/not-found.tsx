import { Button } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/Section";

export default function NotFound() {
  return (
    <section className="pb-28 pt-40 sm:pt-48">
      <Container className="max-w-2xl text-center">
        <Eyebrow>Page not found</Eyebrow>
        <h1 className="mt-4 text-5xl sm:text-6xl">This path leads nowhere, gently</h1>
        <p className="mt-5 text-lg text-muted">The page you were looking for has moved or no longer exists.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/">Back to home</Button>
          <Button href="/contact" variant="outline">
            Contact us
          </Button>
        </div>
      </Container>
    </section>
  );
}
