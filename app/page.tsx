import type { Metadata } from "next";
import { ScrollRevealObserver } from "@/components/ScrollReveal";
import { LandingSections } from "@/components/landing/LandingSections";

export const metadata: Metadata = {
  title: "SleepWell — Sleep the Japanese Way",
  description:
    "Hand-finished Japanese-style neck-support pillows for deeper, calmer sleep. Supports natural neck alignment with breathable natural fills.",
};

export default function HomePage() {
  return (
    <>
      <ScrollRevealObserver />
      <LandingSections />
    </>
  );
}
