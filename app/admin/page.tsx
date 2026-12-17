import { redirect } from "next/navigation";

/** The CMS starts on the first editable page. */
export default function Page() {
  redirect("/admin/ella");
}
