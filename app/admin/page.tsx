import { redirect } from "next/navigation";

/** Only the Ella page is editable so far. */
export default function Page() {
  redirect("/admin/ella");
}
