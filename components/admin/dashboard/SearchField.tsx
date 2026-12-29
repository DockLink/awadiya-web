"use client";

/**
 * The dashboard's booking search box. Clearing it (by deleting the text or with the
 * browser's ✕ button) submits the form at once, so every booking shows again.
 */
export function SearchField({ defaultValue }: { defaultValue: string }) {
  return (
    <div className="relative mt-1.5 w-72">
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/60">
        <circle cx="9" cy="9" r="5.5" />
        <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
      </svg>
      <input
        key={defaultValue}
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="e.g. Amadi or AV-9JGQ"
        onChange={(e) => {
          if (e.currentTarget.value === "" && defaultValue !== "") e.currentTarget.form?.requestSubmit();
        }}
        className="block w-full rounded-xl border border-forest/35 bg-white py-2.5 pl-10 pr-3.5 text-[0.95rem] text-ink shadow-sm placeholder:text-muted/60 hover:border-forest/60 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
      />
    </div>
  );
}
