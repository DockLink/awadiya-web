import Image from "next/image";
import logoMark from "@/public/images/logo-mark.png";

/**
 * The Avadiya logo (hands holding the dharma wheel, transparent PNG made from
 * public/images/awadiya_logo.jpeg) with both names: Avadiya and 1 World Yoga Shala Ella,
 * until the shala is fully renamed. Text is currentColor, so it works on light and dark backgrounds.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image src={logoMark} alt="" loading="eager" sizes="48px" className="h-11 w-auto shrink-0" />
      <span className="flex flex-col">
        <span className="font-serif text-2xl font-semibold leading-none tracking-wide">Avadiya</span>
        <span className="mt-1 whitespace-nowrap text-[0.6rem] font-medium uppercase leading-none tracking-[0.16em] opacity-80">1 World Yoga Shala · Ella</span>
      </span>
    </span>
  );
}
