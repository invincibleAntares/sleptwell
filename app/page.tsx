import type { Metadata } from "next";
import { BRAND } from "@/lib/config";
import { ScrollRevealObserver } from "@/components/ScrollReveal";
import { LandingSections } from "@/components/landing/LandingSections";

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description:
    "Hand-finished Japanese-style neck-support pillows for deeper, calmer sleep. Supports natural neck alignment with a 30-night trial.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <ScrollRevealObserver />
      <LandingSections />
    </>
  );
}
