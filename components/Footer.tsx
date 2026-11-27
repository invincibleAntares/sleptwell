"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BRAND, BUSINESS_INFO } from "@/lib/config";
import { CrescentMoonIcon } from "@/components/Icons";
import { useStore } from "@/components/StoreProvider";

export function Footer() {
  const { showToast } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Oops, that doesn't look like a valid email. Mind checking it?");
      return;
    }
    setError("");
    setSubscribed(true);
    setEmail("");
    showToast("You're in! Use SLEEP10 for 10% off.", "success");
  };

  return (
    <footer className="bg-espresso text-cream border-t border-brown/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Blurb + Newsletter */}
          <div className="lg:col-span-5 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2 text-cream">
              <CrescentMoonIcon className="w-5 h-5 text-caramel" />
              <span className="font-serif text-3xl font-semibold tracking-tight">
                {BRAND.name}
              </span>
            </Link>
            <p className="text-sm text-sand/90 max-w-sm leading-relaxed font-light">
              {BRAND.subTagline} Honest materials, lower Japanese-inspired support, and zero
              guesswork.
            </p>

            <div className="pt-2">
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-3">
                Get 10% off your first pillow
              </p>
              {subscribed ? (
                <div className="p-4 rounded-2xl bg-brown/30 border border-caramel/40 text-sm text-cream">
                  Thanks for joining. Use code{" "}
                  <span className="font-semibold text-caramel">{BRAND.couponCode}</span> at
                  checkout for 10% off.
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-md">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Email address for newsletter"
                    className="flex-1 min-h-[44px] px-4 rounded-full bg-brown/25 border border-sand/30 text-sm text-cream placeholder:text-sand/60 focus:border-caramel focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-6 rounded-full bg-caramel text-espresso text-xs uppercase tracking-[0.12em] font-medium hover:bg-sand transition-colors cursor-pointer"
                  >
                    Join
                  </button>
                </form>
              )}
              {error && <p className="mt-2 text-xs text-sand">{error}</p>}
            </div>
          </div>

          {/* Link Columns: Help, Company, Legal */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-4">
                Help
              </h3>
              <ul className="space-y-2.5 text-sm text-sand/90 font-light">
                <li>
                  <Link href="/product" className="hover:text-cream transition-colors">
                    The Pillow
                  </Link>
                </li>
                <li>
                  <Link href="/track-order" className="hover:text-cream transition-colors">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-cream transition-colors">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-cream transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-4">
                Company
              </h3>
              <ul className="space-y-2.5 text-sm text-sand/90 font-light">
                <li>
                  <Link href="/about" className="hover:text-cream transition-colors">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link href="/product#reviews" className="hover:text-cream transition-colors">
                    Customer Reviews
                  </Link>
                </li>
                <li>
                  <Link href="/shipping-policy" className="hover:text-cream transition-colors">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="hover:text-cream transition-colors">
                    Returns &amp; Refunds
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-4">
                Legal
              </h3>
              <ul className="space-y-2.5 text-sm text-sand/90 font-light">
                <li>
                  <Link href="/privacy-policy" className="hover:text-cream transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms-and-conditions" className="hover:text-cream transition-colors">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="hover:text-cream transition-colors">
                    30-Night Trial Terms
                  </Link>
                </li>
                <li>
                  <a
                    href={`mailto:${BUSINESS_INFO.supportEmail}`}
                    className="hover:text-cream transition-colors"
                  >
                    {BUSINESS_INFO.supportEmail}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Legal and Business Information (Indian E-Commerce Compliance) */}
        <div className="mt-12 pt-6 border-t border-brown/35 text-xs text-sand/75 leading-relaxed grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="uppercase tracking-[0.1em] text-caramel font-medium mb-1">
              Legal &amp; Business Information
            </p>
            <p>
              {BUSINESS_INFO.legalName} · GSTIN: {BUSINESS_INFO.gstin} · Country of Origin:{" "}
              {BUSINESS_INFO.countryOfOrigin}
            </p>
            <p>{BUSINESS_INFO.registeredAddress}</p>
          </div>
          <div className="md:text-right">
            <p className="uppercase tracking-[0.1em] text-caramel font-medium mb-1">
              Grievance Officer
            </p>
            <p>
              {BUSINESS_INFO.grievanceOfficerName} ·{" "}
              <a
                href={`mailto:${BUSINESS_INFO.grievanceOfficerEmail}`}
                className="underline hover:text-cream"
              >
                {BUSINESS_INFO.grievanceOfficerEmail}
              </a>
            </p>
            <p>{BUSINESS_INFO.businessHours}</p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-brown/40 flex flex-col sm:flex-row items-center justify-between gap-6">
          <p className="text-xs text-sand/80">© 2026 {BRAND.name}. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-2" aria-label="Accepted payment methods">
            {["UPI", "VISA", "Mastercard", "RuPay", "COD"].map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded-md border border-sand/30 bg-brown/20 text-[11px] tracking-wider text-sand"
              >
                {method}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#instagram"
              aria-label="SleptWell on Instagram"
              onClick={(e) => {
                e.preventDefault();
                showToast("@sleptwell.in on Instagram");
              }}
              className="w-9 h-9 rounded-full border border-sand/30 flex items-center justify-center text-sand hover:text-cream hover:border-caramel transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="#youtube"
              aria-label="SleptWell on YouTube"
              onClick={(e) => {
                e.preventDefault();
                showToast("SleptWell on YouTube");
              }}
              className="w-9 h-9 rounded-full border border-sand/30 flex items-center justify-center text-sand hover:text-cream hover:border-caramel transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
                <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
                <polygon points="10,9.5 15.5,12 10,14.5" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
