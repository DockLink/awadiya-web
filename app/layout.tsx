import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { site } from "@/data/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";
import { JsonLd } from "@/components/ui/JsonLd";
import { organizationJsonLd } from "@/lib/jsonld";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Avadiya | Yoga in Ella & Spiritual Retreats in Sri Lanka",
    template: "%s | Avadiya",
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_LK",
    images: [{ url: "/images/home/og-home.jpg", width: 1200, height: 630, alt: "Avadiya, Sri Lanka" }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#2f3e2c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-LK" className={`${cormorant.variable} ${dmSans.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <HideOnAdmin>
          <Header />
        </HideOnAdmin>
        <main id="main" className="flex-1">
          {children}
        </main>
        <HideOnAdmin>
          <Footer />
          <WhatsAppFab />
        </HideOnAdmin>
        <JsonLd data={organizationJsonLd()} />
      </body>
    </html>
  );
}
