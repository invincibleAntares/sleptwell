import type { Metadata } from "next";
import "./globals.css";
import { BRAND, BUSINESS_INFO } from "@/lib/config";
import { StoreProvider } from "@/components/StoreProvider";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { GlobalModals } from "@/components/GlobalModals";
import { FloatingWidgets } from "@/components/FloatingWidgets";
import { CookieBanner } from "@/components/CookieBanner";
import { MetaPixel } from "@/components/MetaPixel";

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS_INFO.siteUrl),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Hand-finished Japanese-style neck-support pillows for deeper, calmer sleep. Supports natural neck alignment with a 30-night sleep trial.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Hand-finished neck-support pillows for deeper, calmer sleep. Free shipping over ₹999.",
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-cream text-espresso">
        <StoreProvider>
          <AnnouncementBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <GlobalModals />
          <FloatingWidgets />
          <CookieBanner />
        </StoreProvider>
        <MetaPixel />
      </body>
    </html>
  );
}
