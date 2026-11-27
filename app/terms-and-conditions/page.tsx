import type { Metadata } from "next";
import { BRAND, BUSINESS_INFO } from "@/lib/config";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms of using SleptWell, pricing, SLEEP10 coupon rules, product disclaimer, limitation of liability, and Indian governing law.",
  alternates: { canonical: "/terms-and-conditions" },
};

const SECTIONS = [
  { id: "site-use", title: "1. Use of the Site" },
  { id: "orders-pricing", title: "2. Orders & Pricing" },
  { id: "payment-coupons", title: "3. Payment & Coupons" },
  { id: "ip", title: "4. Intellectual Property" },
  { id: "disclaimer", title: "5. Product Disclaimer" },
  { id: "liability", title: "6. Limitation of Liability" },
  { id: "law", title: "7. Governing Law & Amendments" },
];

export default function TermsPage() {
  return (
    <LegalLayout
      eyebrow="Terms"
      title="Terms & Conditions"
      lastUpdated="November 2026"
      sections={SECTIONS}
    >
      <section id="site-use" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">1. Use of the Site</h2>
        <p>
          By browsing or ordering from {BRAND.name} ({BUSINESS_INFO.legalName}), you agree to
          provide accurate delivery and contact information and to use this website for lawful
          personal shopping only.
        </p>
      </section>

      <section id="orders-pricing" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">2. Orders &amp; Pricing</h2>
        <p>
          All prices are listed in Indian Rupees (₹) inclusive of applicable GST. While we aim for
          complete accuracy, we reserve the right to cancel an order in the rare event of a pricing
          or stock error and issue a full refund immediately.
        </p>
      </section>

      <section id="payment-coupons" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">3. Payment &amp; Coupons</h2>
        <p>
          Online payments are processed securely via Razorpay. Coupon code{" "}
          <strong>{BRAND.couponCode}</strong> gives 10% off your item subtotal, can be applied once
          per order, and cannot be combined with other promotional codes or redeemed for cash.
        </p>
      </section>

      <section id="ip" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">4. Intellectual Property</h2>
        <p>
          All copy, product photography, graphics, and the {BRAND.name} name and mark belong to{" "}
          {BUSINESS_INFO.legalName} and may not be reproduced without written permission.
        </p>
      </section>

      <section id="disclaimer" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">5. Product Disclaimer</h2>
        <p>
          <strong>Not a medical device. Individual results vary.</strong> Our pillow is designed for
          comfort and to support natural neck alignment during sleep; it is not intended to
          diagnose, treat, cure, or prevent any medical condition.
        </p>
      </section>

      <section id="liability" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">6. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by Indian law, {BUSINESS_INFO.legalName}&apos;s total
          liability for any claim arising out of an order is limited to the amount you paid for that
          order.
        </p>
      </section>

      <section id="law" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">7. Governing Law &amp; Amendments</h2>
        <p>
          These terms are governed by the laws of India, with courts in{" "}
          <strong>{BUSINESS_INFO.jurisdictionCity}</strong> holding exclusive jurisdiction. We may
          update these terms occasionally; the date at the top reflects the latest version.
        </p>
      </section>
    </LegalLayout>
  );
}

