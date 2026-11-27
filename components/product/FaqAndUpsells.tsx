"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BRAND, FAQ_ITEMS } from "@/lib/config";
import { ChevronDownIcon } from "@/components/Icons";

export function FaqAndUpsells() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const topFaqs = FAQ_ITEMS.slice(0, 6);

  return (
    <>
      {/* FAQ */}
      <section
        id="faq"
        className="py-14 lg:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 reveal"
      >
        <div className="text-center mb-10 space-y-2">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
            Common Questions
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
            Everything you might wonder
          </h2>
        </div>

        <div className="divide-y divide-sand border-y border-sand">
          {topFaqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-medium text-espresso hover:text-caramel transition-colors cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDownIcon
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-brown leading-relaxed">{item.answer}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/faq"
            className="text-xs uppercase tracking-[0.12em] text-espresso hover:text-caramel underline underline-offset-4"
          >
            Read all questions &rarr;
          </Link>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="bg-espresso text-cream py-16 lg:py-24 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-2xl mx-auto space-y-5">
          <p className="text-xs uppercase tracking-[0.14em] text-caramel font-medium">
            Rest, Naturally
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-tight">
            Ready for a calmer morning?
          </h2>
          <p className="text-sm sm:text-base text-sand font-light">
            30-night trial. Free shipping over ₹999. Extra 10% off with {BRAND.couponCode}.
          </p>
          <div className="pt-2">
            <a
              href="#buy-box"
              className="inline-flex items-center justify-center min-h-[50px] px-9 rounded-full bg-cream text-espresso text-xs uppercase tracking-[0.14em] font-semibold hover:bg-sand transition-colors"
            >
              Shop the Pillow
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
