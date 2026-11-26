import type { Metadata } from "next";
import { BRAND, FAQ_ITEMS, FILL_OPTIONS, IMAGES } from "@/lib/config";
import { ScrollRevealObserver } from "@/components/ScrollReveal";
import { ProductHero } from "@/components/product/ProductHero";
import { ProductStorySections } from "@/components/product/ProductStorySections";
import { ReviewsSection } from "@/components/product/ReviewsSection";
import { FaqAndUpsells } from "@/components/product/FaqAndUpsells";

export const metadata: Metadata = {
  title: "SleepWell Japanese Neck-Support Pillow",
  description:
    "Hand-finished Japanese-style neck-support pillow. Supports natural neck alignment with breathable natural fills, 3 heights, and a 30-night trial.",
  openGraph: {
    title: "SleepWell Japanese Neck-Support Pillow",
    description:
      "Supports natural neck alignment. 4.8★ from 550+ sleepers. Extra 10% off with SLEEP10.",
    images: [{ url: IMAGES.gallery[0].src }],
  },
};

export default function ProductPage() {
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "SleepWell Japanese Neck-Support Pillow",
    image: IMAGES.gallery.slice(0, 6).map((g) => g.src),
    description:
      "Hand-finished Japanese-style neck-support pillow designed to support natural neck alignment with breathable natural fills and a washable combed cotton cover.",
    brand: {
      "@type": "Brand",
      name: BRAND.name,
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: FILL_OPTIONS[0].price,
      highPrice: FILL_OPTIONS[2].price,
      availability: "https://schema.org/InStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: BRAND.rating,
      reviewCount: BRAND.reviewCount,
    },
  };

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <ScrollRevealObserver />
      <ProductHero />
      <ProductStorySections />
      <ReviewsSection />
      <FaqAndUpsells />
    </>
  );
}

