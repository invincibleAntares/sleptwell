import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS_INFO } from "@/lib/config";
import { ContactForm } from "@/components/pages/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Questions about the SleptWell pillow, your order, or the 30-night trial? Reach us by email, WhatsApp, or our contact form.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">Get in Touch</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso">
          We&apos;re here to help you sleep easier
        </h1>
        <p className="text-base text-brown leading-relaxed">
          Have a question about the contour height, an order, or starting a 30-night trial return?
          Send us a note below—real humans read every message.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl bg-beige/70 border border-sand space-y-4 text-sm">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
                Support Email
              </p>
              <a
                href={`mailto:${BUSINESS_INFO.supportEmail}`}
                className="text-base font-medium text-espresso hover:text-caramel"
              >
                {BUSINESS_INFO.supportEmail}
              </a>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
                WhatsApp
              </p>
              <a
                href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-medium text-espresso hover:text-caramel"
              >
                {BUSINESS_INFO.whatsappDisplay}
              </a>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
                Business Hours
              </p>
              <p className="text-brown">{BUSINESS_INFO.businessHours}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
                Registered Address
              </p>
              <p className="text-brown">{BUSINESS_INFO.registeredAddress}</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white-warm border border-sand space-y-2 text-xs text-brown leading-relaxed">
            <p className="uppercase tracking-[0.12em] text-espresso font-semibold">
              Legal &amp; Business Information
            </p>
            <p>Legal Entity: {BUSINESS_INFO.legalName}</p>
            <p>GSTIN: {BUSINESS_INFO.gstin}</p>
            <p>
              Grievance Officer: {BUSINESS_INFO.grievanceOfficerName} (
              {BUSINESS_INFO.grievanceOfficerEmail})
            </p>
            <p>Country of Origin: {BUSINESS_INFO.countryOfOrigin}</p>
          </div>

          <div className="p-6 rounded-2xl bg-beige/50 border border-sand space-y-2">
            <h2 className="font-serif text-xl text-espresso">Quick answers</h2>
            <p className="text-xs text-brown">
              Most questions about washing, delivery times, and returns are answered in our FAQ.
            </p>
            <Link
              href="/faq"
              className="inline-block text-xs uppercase tracking-[0.12em] text-espresso font-medium underline underline-offset-4 hover:text-caramel pt-1"
            >
              Browse FAQ &rarr;
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

