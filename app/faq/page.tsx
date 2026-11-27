import type { Metadata } from "next";
import Link from "next/link";
import { FAQ_ITEMS } from "@/lib/config";
import { FaqClient } from "@/components/pages/FaqClient";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about SleptWell's Japanese-style neck-support pillow, dual-height sizing, shipping, 30-night trial, payments, and washing care.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10">
        <header className="space-y-3">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">Help</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso">
            Frequently Asked Questions
          </h1>
          <p className="text-base text-brown">
            Everything you might want to know before trying SleptWell. Still have a question?{" "}
            <Link href="/contact" className="underline text-espresso hover:text-caramel">
              Write to us
            </Link>
            .
          </p>
        </header>

        <FaqClient />
      </div>
    </>
  );
}

