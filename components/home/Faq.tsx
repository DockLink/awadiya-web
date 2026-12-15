import { homeFaq } from "@/data/faq";
import { FaqList } from "@/components/shared/FaqList";

export function Faq() {
  return <FaqList items={homeFaq} id="home-faq" />;
}
