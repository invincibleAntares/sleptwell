import type { Metadata } from "next";
import { BUSINESS_INFO } from "@/lib/config";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "SleptWell shipping timelines, free shipping over ₹999, order tracking, serviceable Indian pincodes, and damaged parcel support.",
  alternates: { canonical: "/shipping-policy" },
};

const SECTIONS = [
  { id: "processing", title: "1. Processing Time" },
  { id: "timelines", title: "2. Delivery Timelines" },
  { id: "charges", title: "3. Shipping Charges" },
  { id: "tracking", title: "4. Order Tracking" },
  { id: "pincodes", title: "5. Serviceable Pincodes" },
  { id: "damaged", title: "6. Damaged or Lost Parcels" },
];

export default function ShippingPolicyPage() {
  return (
    <LegalLayout
      eyebrow="Shipping"
      title="Shipping Policy"
      lastUpdated="November 2026"
      sections={SECTIONS}
    >
      <section id="processing" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">1. Processing Time</h2>
        <p>
          Orders placed before 2:00 PM IST on business days (Monday to Saturday) are packed and
          handed over to our courier partner within 24 hours. Orders placed on Sunday or public
          holidays ship the next business day.
        </p>
      </section>

      <section id="timelines" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">2. Delivery Timelines</h2>
        <p>
          Most metro cities (Bengaluru, Mumbai, Delhi NCR, Pune, Hyderabad, Chennai) receive orders
          in 2 to 4 business days. Rest of India typically takes 3 to 5 business days. Remote
          locations may take up to 7 days.
        </p>
      </section>

      <section id="charges" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">3. Shipping Charges</h2>
        <p>
          Standard shipping is <strong>free on all orders over ₹999</strong>. For orders under
          ₹999, a flat ₹79 shipping fee applies. Cash on Delivery (COD) carries an additional ₹49
          handling fee charged by our courier partner.
        </p>
      </section>

      <section id="tracking" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">4. Order Tracking</h2>
        <p>
          As soon as your pillow leaves our warehouse, we email you a tracking link. You can also
          check your order progress anytime on our{" "}
          <a href="/track-order" className="underline text-espresso hover:text-caramel">
            Track Order
          </a>{" "}
          page.
        </p>
      </section>

      <section id="pincodes" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">5. Serviceable Pincodes</h2>
        <p>
          We ship across 19,000+ Indian pincodes through reliable national couriers. If your
          pincode isn&apos;t reachable for COD, you can still complete your order with UPI or card.
        </p>
      </section>

      <section id="damaged" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">6. Damaged or Lost Parcels</h2>
        <p>
          If your parcel arrives torn, wet, or visibly damaged, please take a quick photo and email{" "}
          <a
            href={`mailto:${BUSINESS_INFO.supportEmail}`}
            className="underline text-espresso hover:text-caramel"
          >
            {BUSINESS_INFO.supportEmail}
          </a>{" "}
          within 48 hours of delivery. We&apos;ll send a replacement right away at no cost.
        </p>
      </section>
    </LegalLayout>
  );
}

