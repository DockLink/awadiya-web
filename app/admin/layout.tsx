import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Avadiya CMS", template: "%s | Avadiya CMS" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-svh bg-sand">{children}</div>;
}
