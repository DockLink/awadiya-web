import type { ReactNode } from "react";

export function Steps({ steps }: { steps: { title: string; text: ReactNode }[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3 sm:gap-6">
      {steps.map((s, i) => (
        <li key={s.title} className="reveal relative rounded-2xl bg-white p-6 ring-1 ring-forest/5 sm:p-7">
          <span className="font-serif text-5xl leading-none text-clay/80">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-4 text-2xl">{s.title}</h3>
          <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
