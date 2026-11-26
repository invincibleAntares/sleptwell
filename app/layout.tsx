import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { GlobalModals } from "@/components/GlobalModals";
import { FloatingWidgets } from "@/components/FloatingWidgets";

export const metadata: Metadata = {
  title: {
    default: "SleepWell — Sleep the Japanese Way",
    template: "%s | SleepWell",
  },
  description:
    "Hand-finished Japanese-style neck-support pillows crafted for deeper, calmer sleep. Supports natural neck alignment with breathable materials and a 30-night trial.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "SleepWell — Japanese-Style Neck-Support Pillows",
    description:
      "Hand-finished neck-support pillows for deeper, calmer sleep. Free shipping over ₹999.",
    type: "website",
    locale: "en_IN",
    siteName: "SleepWell",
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
        </StoreProvider>
      </body>
    </html>
  );
}
