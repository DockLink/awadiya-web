"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** The public header, footer and WhatsApp button stay off the /admin pages. */
export function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname === "/admin" || pathname.startsWith("/admin/") ? null : children;
}
