import { site } from "@/data/site";

/** wa.me link with a pre-filled message. */
export function waLink(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Pre-filled message per page, so the team knows where a guest came from. */
export function waMessageFor(pathname: string): string {
  switch (pathname) {
    case "/ella-yoga-classes":
      return "Hi, I saw the Ella class schedule and would like to join a class on ";
    case "/retreats":
      return "Hi, I'm interested in the Avadiya retreat on ";
    case "/contact":
      return "Hi, I have a question about ";
    default:
      return "Hi, I found you on the Avadiya website and would like to know more about ";
  }
}
