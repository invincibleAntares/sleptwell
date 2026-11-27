import type { Metadata } from "next";
import { BUSINESS_INFO } from "@/lib/config";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Returns, Refunds & Cancellation",
  description:
    "SleptWell's 30-night sleep trial, 7-day return pickup, refund timelines to your original payment method, and order cancellation policy.",
  alternates: { canonical: "/refund-policy" },
};

const SECTIONS = [
  { id: "trial", title: "1. 30-Night Sleep Trial" },
  { id: "conditions", title: "2. Return Conditions" },
  { id: "steps", title: "3. How to Start a Return" },
  { id: "refunds", title: "4. Refund Timelines & Method" },
  { id: "cancellation", title: "5. Order Cancellation" },
  { id: "non-returnable", title: "6. Non-Returnable Items" },
];

export default function RefundPolicyPage() {
  return (
    <LegalLayout
      eyebrow="Returns & Refunds"
      title="Returns, Refunds & Cancellation"
      lastUpdated="November 2026"
      sections={SECTIONS}
    >
      <section id="trial" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">1. 30-Night Sleep Trial</h2>
        <p>
          Switching to a lower, contoured pillow can take 5 to 10 nights for your neck to adjust.
          That&apos;s why every SleptWell pillow includes a 30-night home trial starting from the day
          it&apos;s delivered.
        </p>
      </section>

      <section id="conditions" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">2. Return Conditions</h2>
        <p>
          If it&apos;s not working for you within 30 nights, you can request a return. We only ask
          that the pillow and removable outer cover are clean, undamaged, and free of stains or
          tears.
        </p>
      </section>

      <section id="steps" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">3. How to Start a Return</h2>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li>
            Email{" "}
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="underline text-espresso hover:text-caramel"
            >
              {BUSINESS_INFO.supportEmail}
            </a>{" "}
            with your Order ID (e.g. SW-10421) and a short note.
          </li>
          <li>We schedule a reverse pickup from your address within 2 to 3 business days.</li>
          <li>Pack the pillow in its original bag or any secure outer wrap for the courier.</li>
          <li>Once picked up and checked, we process your refund.</li>
        </ol>
      </section>

      <section id="refunds" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">4. Refund Timelines &amp; Method</h2>
        <p>
          Prepaid orders (UPI, cards, netbanking) are refunded to your{" "}
          <strong>original payment method</strong> within 5 to 7 business days after pickup
          verification. For COD orders, we send a secure payout link or UPI transfer to your
          nominated account.
        </p>
      </section>

      <section id="cancellation" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">5. Order Cancellation</h2>
        <p>
          You can cancel an order anytime before it is dispatched from our warehouse. Email us
          immediately with your Order ID and we&apos;ll cancel and refund it in full.
        </p>
      </section>

      <section id="non-returnable" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">6. Non-Returnable Items</h2>
        <p>
          Items returned after the 30-night trial window, or pillows with physical damage, burns,
          pet damage, or missing outer covers, cannot be accepted for a refund.
        </p>
      </section>
    </LegalLayout>
  );
}

