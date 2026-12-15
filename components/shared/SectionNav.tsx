"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: string; label: string };

/** Sticky in-page menu for long pages. Highlights the section currently on screen. */
export function SectionNav({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 160; // px below the top of the viewport (header + this menu)
      let current: string | null = null;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  // Keep the active link visible in the horizontally scrolling list (without moving the page).
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (!active) {
      list.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    const link = list.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
    if (link) list.scrollTo({ left: link.offsetLeft - list.clientWidth / 2 + link.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label={label} className="sticky top-16 z-30 border-b border-forest/10 bg-sand/95 backdrop-blur">
      <ul ref={listRef} className="no-scrollbar relative mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 sm:px-6">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "true" : undefined}
              className="inline-flex min-h-10 items-center rounded-full px-4 text-sm text-muted transition-colors hover:text-forest aria-[current=true]:bg-forest aria-[current=true]:text-sand"
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
