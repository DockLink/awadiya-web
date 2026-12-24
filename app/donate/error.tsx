"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { Container, Eyebrow } from "@/components/ui/Section";

/**
 * Shown when the Donate page can't read Supabase. Campaigns and money totals only ever come from
 * the database, so nothing made-up is shown in their place.
 */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="pb-28 pt-40 sm:pt-48">
      <Container className="max-w-2xl text-center">
        <Eyebrow>Donate</Eyebrow>
        <h1 className="mt-4 text-5xl sm:text-6xl">The campaigns couldn’t load</h1>
        <p className="mt-5 text-lg text-muted">Please try again in a moment.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => retry()} className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 font-medium text-white hover:bg-clay-dark">
            Try again
          </button>
          <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-full border border-forest/30 px-6 font-medium text-forest hover:bg-forest hover:text-sand">
            Contact us
          </Link>
        </div>
      </Container>
    </section>
  );
}
