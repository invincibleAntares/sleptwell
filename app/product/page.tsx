import type { Metadata } from "next";
import { Suspense } from "react";
import { BRAND, FAQ_ITEMS, IMAGES, PRODUCT } from "@/lib/config";
import { PLACEHOLDER_REVIEWS, computeReviewStats } from "@/lib/reviews";
import { listReviews } from "@/lib/server/db";
import { ScrollRevealObserver } from "@/components/ScrollReveal";
import { ProductHero } from "@/components/product/ProductHero";
import { ProductStorySections } from "@/components/product/ProductStorySections";
import { ReviewsSection } from "@/components/product/ReviewsSection";
import { FaqAndUpsells } from "@/components/product/FaqAndUpsells";

export const metadata: Metadata = {
  title: PRODUCT.name,
  description:
    "Hand-finished Japanese-style neck-support pillow in one universal OEM dual-contour size. Supports natural neck alignment with a 30-night trial.",
  alternates: {
    canonical: "/product",
  },
  openGraph: {
    title: PRODUCT.name,
    description:
      "Supports natural neck alignment. 30-night sleep trial. Extra 10% off with SLEEP10.",
    images: [{ url: IMAGES.mainProduct }],
  },
};

async function ProductJsonLd() {
  const realApproved = await listReviews("approved");
  const activeReviews =
    realApproved.length > 0
      ? realApproved
      : BRAND.SHOW_PLACEHOLDER_REVIEWS
      ? PLACEHOLDER_REVIEWS
      : [];
  const stats = computeReviewStats(activeReviews);
  const includeAggregate = realApproved.length >= 5 || BRAND.SHOW_PLACEHOLDER_REVIEWS;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: PRODUCT.name,
    image: IMAGES.gallery.map((g) => g.src),
    description:
      "Hand-finished Japanese-style neck-support pillow in a universal OEM dual-contour size with a breathable washable outer cover.",
    brand: {
      "@type": "Brand",
      name: BRAND.name,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: PRODUCT.price,
      availability: "https://schema.org/InStock",
    },
    ...(includeAggregate && stats.total > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: stats.average,
            reviewCount: stats.total,
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
    />
  );
}

export default function ProductPage() {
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
      <Suspense fallback={null}>
        <ProductJsonLd />
      </Suspense>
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
