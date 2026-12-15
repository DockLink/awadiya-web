import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "outline-light" | "outline" | "whatsapp" | "light";

const styles: Record<Variant, string> = {
  primary: "bg-clay text-white hover:bg-clay-dark",
  outline: "border border-forest/30 text-forest hover:bg-forest hover:text-sand",
  "outline-light": "border border-white/70 text-white hover:bg-white hover:text-forest",
  whatsapp: "bg-whatsapp text-white hover:bg-whatsapp-dark",
  light: "bg-sand text-forest hover:bg-white",
};

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[0.95rem] font-medium transition-colors duration-200";

type Props = { href: string; variant?: Variant; children: ReactNode; className?: string } & Omit<
  ComponentProps<"a">,
  "href" | "className"
>;

/** Internal routes use next/link; anything else opens as an external link. */
export function Button({ href, variant = "primary", children, className = "", ...rest }: Props) {
  const cls = `${base} ${styles[variant]} ${className}`;
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}
