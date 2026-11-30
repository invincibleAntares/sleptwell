import type { Metadata } from "next";
import { BUSINESS_INFO } from "@/lib/config";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How SleptWell collects, uses, and protects your personal data under India's Digital Personal Data Protection (DPDP) Act 2023.",
  alternates: { canonical: "/privacy-policy" },
};

const SECTIONS = [
  { id: "data-collected", title: "1. Data We Collect" },
  { id: "how-used", title: "2. How We Use Your Data" },
  { id: "third-parties", title: "3. Third-Party Services" },
  { id: "retention", title: "4. Data Retention" },
  { id: "rights", title: "5. Your Rights (DPDP Act 2023)" },
  { id: "contact", title: "6. Privacy Contact" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      eyebrow="Privacy"
      title="Privacy Policy"
      lastUpdated="November 2026"
      sections={SECTIONS}
    >
      <section id="data-collected" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">1. Data We Collect</h2>
        <p>
          When you place an order or contact us, we collect only what&apos;s needed: your name,
          email address, phone number, and shipping address. Payment card or UPI details are
          handled directly by Razorpay—SleptWell never stores your card numbers or UPI PIN.
        </p>
        <p>
          We also use essential browser storage (for your shopping bag and cookie preferences) and
          optional analytics cookies only if you accept them.
        </p>
      </section>

      <section id="how-used" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">2. How We Use Your Data</h2>
        <p>
          We use your details to process orders, send shipping updates, handle 30-night trial
          returns, verify customer reviews, and answer support emails. We never sell or rent your
          personal data to third parties.
        </p>
      </section>

      <section id="third-parties" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">3. Third-Party Services</h2>
        <p>We share only the minimum required data with trusted partners:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>Payment Gateway:</strong> Razorpay Software Pvt. Ltd. for secure payment
            processing.
          </li>
          <li>
            <strong>Courier Partners:</strong> National logistics providers to deliver or pick up
            your parcel.
          </li>
          <li>
            <strong>Email Delivery:</strong> Transactional email providers for order confirmations
            and review requests.
          </li>
        </ul>
      </section>

      <section id="retention" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">4. Data Retention</h2>
        <p>
          Order and invoice records are retained as required under Indian tax and accounting laws.
          Support messages and marketing preferences are kept only until you ask us to delete them.
        </p>
      </section>

      <section id="rights" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">5. Your Rights (DPDP Act 2023)</h2>
        <p>
          In accordance with India&apos;s Digital Personal Data Protection Act, 2023, you have the
          right to access a summary of your personal data, request corrections, withdraw consent for
          optional communications, or ask for erasure where legally permissible.
        </p>
      </section>

      <section id="contact" className="space-y-2 scroll-mt-28">
        <h2 className="font-serif text-2xl text-espresso">6. Privacy Contact</h2>
        <p>
          For any privacy request or question about your data, reach out via our{" "}
          <a href="/contact" className="underline text-espresso hover:text-caramel">
            Contact page
          </a>
          {BUSINESS_INFO.supportEmail ? (
            <>
              {" "}
              or write to us at{" "}
              <a
                href={`mailto:${BUSINESS_INFO.supportEmail}`}
                className="underline text-espresso hover:text-caramel"
              >
                {BUSINESS_INFO.supportEmail}
              </a>
            </>
          ) : null}
          .
        </p>
      </section>
    </LegalLayout>
  );
}

