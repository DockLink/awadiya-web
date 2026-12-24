import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/login/actions";

const pages = [
  { href: "/admin/dashboard", label: "Dashboard", ready: true },
  { href: "/admin/ella", label: "Ella Classes", ready: true },
  { href: "/admin/retreats", label: "Retreats", ready: true },
  { href: "#", label: "Home", ready: false },
  { href: "#", label: "Our Story", ready: false },
  { href: "#", label: "Gallery", ready: false },
  { href: "/admin/donate", label: "Donate", ready: true },
  { href: "#", label: "Contact", ready: false },
];

export function AdminShell({ active, title, viewHref, children }: { active: string; title: string; viewHref: string; children: ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-forest/10 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:px-8">
          <p className="font-serif text-2xl text-forest">Avadiya CMS</p>
          <nav aria-label="Pages" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
            {pages.map((p) =>
              p.ready ? (
                <Link
                  key={p.label}
                  href={p.href}
                  aria-current={p.href === active ? "page" : undefined}
                  className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-forest hover:bg-stone aria-[current=page]:bg-forest aria-[current=page]:text-sand"
                >
                  {p.label}
                </Link>
              ) : (
                <span key={p.label} title="Coming soon" className="shrink-0 cursor-default px-3 py-1.5 text-sm text-muted/60">
                  {p.label}
                </span>
              ),
            )}
          </nav>
          <form action={signOut}>
            <button type="submit" className="text-sm font-medium text-clay hover:underline">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-4xl sm:text-5xl">{title}</h1>
          <a href={viewHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full border border-forest/20 px-4 text-sm font-medium text-forest hover:bg-white">
            View page on the site ↗
          </a>
        </div>
        {children}
      </main>
    </>
  );
}
