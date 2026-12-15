/**
 * Placeholder logo: a rising-sun mark and wordmark drawn in currentColor so it
 * works on light and dark backgrounds. Replace with the real logo when ready.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="size-8 shrink-0" aria-hidden focusable={false} fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="20" cy="20" r="18.5" opacity="0.35" />
        <path d="M9 25a11 11 0 0 1 22 0" strokeLinecap="round" />
        <path d="M20 9v4M11.5 12.5l2.6 2.6M28.5 12.5l-2.6 2.6M6 25h28" strokeLinecap="round" />
        <path d="M14 30h12" strokeLinecap="round" opacity="0.6" />
      </svg>
      <span className="font-serif text-2xl font-semibold tracking-wide leading-none">Avadiya</span>
    </span>
  );
}
