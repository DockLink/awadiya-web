"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { Logo } from "@/components/ui/Logo";
import { Close, Menu, WhatsAppIcon } from "@/components/ui/Icons";
import { waLink } from "@/lib/whatsapp";

export function Header() {
  const pathname = usePathname();
  const [atTop, setAtTop] = useState(true);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-sand"
      >
        Skip to content
      </a>
      <header
        data-top={atTop && !open ? "true" : "false"}
        className="site-header fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow,padding] duration-300"
      >
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 transition-[height] duration-300 ${
            atTop ? "h-20" : "h-16"
          }`}
        >
          <Link href="/" aria-label={`${site.name} and ${site.locations.ella.name}, home`} className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-6 text-[0.95rem] xl:gap-8">
              {site.nav.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative py-2 opacity-90 transition-opacity hover:opacity-100 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform ${
                        active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/book"
              className="inline-flex min-h-11 items-center rounded-full bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
            >
              Book
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-40 overflow-y-auto bg-forest px-5 pb-10 pt-28 text-sand lg:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            <li>
              <Link ref={firstLink} href="/" className="block py-3 font-serif text-4xl">
                Home
              </Link>
            </li>
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="block py-3 font-serif text-4xl aria-[current=page]:text-stone/60"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-10 border-t border-sand/15 pt-8">
          <a
            href={waLink("Hi, I found you on the Avadiya website and would like to know more about ")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-medium text-white"
          >
            <WhatsAppIcon /> {site.phoneDisplay}
          </a>
          <p className="mt-4 text-sm text-sand/70">{site.replyTime}</p>
        </div>
      </div>
    </>
  );
}
