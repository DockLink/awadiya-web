import Link from "next/link";
import type { ReactNode } from "react";
import { legalPages } from "@/data/site";
import { Container } from "@/components/ui/Section";

/** Readable single-column layout shared by the policy pages and Contact details. */
export function LegalPage({ title, updated, path, children }: { title: string; updated?: string; path: string; children: ReactNode }) {
  return (
    <section className="pb-24 pt-36 sm:pt-44">
      <Container>
        <div className="max-w-3xl">
          <h1 className="text-5xl">{title}</h1>
          {updated && <p className="mt-5 text-muted">Last updated: {updated}</p>}
          <div className="mt-6 space-y-5 leading-relaxed text-muted [&_h2]:mt-12 [&_h2]:text-3xl [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-clay">
            {children}
          </div>
          <nav aria-label="Policies and contact" className="mt-16 border-t border-forest/15 pt-6">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {legalPages.filter((p) => p.href !== path).map((p) => (
                <li key={p.href}>
                  <LegalLink href={p.href}>{p.label}</LegalLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </section>
  );
}

const linkClass = "text-clay underline underline-offset-4 hover:text-clay-dark";

/** Inline link; internal paths use the router, everything else is a plain anchor. */
export function LegalLink({ href, children }: { href: string; children: ReactNode }) {
  if (href.startsWith("/")) {
    return <Link href={href} className={linkClass}>{children}</Link>;
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={linkClass} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
      {children}
    </a>
  );
}

/** "When you cancel / What you get" table. */
export function RefundTable({ label, rows }: { label: string; rows: [when: string, result: string][] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-forest/10">
      <table className="w-full table-fixed text-left">
        <caption className="sr-only">{label}</caption>
        <thead className="bg-stone/60 text-forest">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">When you cancel</th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">What you get</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-forest/10">
          {rows.map(([when, result]) => (
            <tr key={when} className="align-top">
              <th scope="row" className="px-4 py-4 font-normal text-ink sm:px-6">{when}</th>
              <td className="px-4 py-4 sm:px-6">{result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
