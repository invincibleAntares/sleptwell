"use client";

import React, { useRef, useState } from "react";
import { BRAND, FAQ_ITEMS, UPSELL_PRODUCTS, formatINR } from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon, StarsRow } from "@/components/Icons";

export function FaqAndUpsells() {
  const { addToCart } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const scrollCarousel = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 300, behavior: "smooth" });
  };

  return (
    <>
      {/* J) FAQ */}
      <section
        id="faq"
        className="py-14 lg:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 reveal"
      >
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
            Questions &amp; Answers
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
            Everything you might wonder
          </h2>
        </div>

        <div className="divide-y divide-sand border-y border-sand">
          {FAQ_ITEMS.map((item, idx) => {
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
      </section>

      {/* K) You May Also Like Carousel */}
      <section
        id="you-may-also-like"
        className="py-14 lg:py-24 bg-beige/60 border-t border-sand reveal"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
                Complete Your Ritual
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
                You may also like
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Scroll products left"
                className="w-11 h-11 rounded-full bg-white-warm border border-sand flex items-center justify-center text-espresso hover:border-espresso transition-colors cursor-pointer"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Scroll products right"
                className="w-11 h-11 rounded-full bg-white-warm border border-sand flex items-center justify-center text-espresso hover:border-espresso transition-colors cursor-pointer"
              >
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex lg:grid lg:grid-cols-4 gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          >
            {UPSELL_PRODUCTS.map((item) => (
              <div
                key={item.id}
                className="min-w-[260px] sm:min-w-[280px] lg:min-w-0 snap-start rounded-2xl bg-white-warm border border-sand p-4 flex flex-col justify-between shadow-[0_10px_30px_rgba(59,42,32,0.06)] hover:-translate-y-1 transition-transform duration-250"
              >
                <div>
                  <div className="rounded-xl overflow-hidden bg-beige aspect-[5/4] mb-4 border border-sand/60">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <StarsRow rating={item.rating} className="w-3.5 h-3.5" />
                  <h3 className="font-serif text-xl font-medium text-espresso mt-1.5">
                    {item.name}
                  </h3>
                  <p className="text-xs text-brown mt-0.5">{item.variant}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-sand/70 flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-espresso">
                    {formatINR(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart(
                        {
                          key: item.id,
                          id: item.id,
                          name: item.name,
                          variant: item.variant,
                          price: item.price,
                          image: item.image,
                        },
                        1,
                        true
                      )
                    }
                    className="min-h-[38px] px-4 rounded-full border border-espresso text-espresso text-xs font-medium hover:bg-espresso hover:text-cream transition-colors cursor-pointer"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* L) Final CTA Banner */}
      <section className="bg-espresso text-cream py-16 lg:py-24 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-2xl mx-auto space-y-5">
          <p className="text-xs uppercase tracking-[0.14em] text-caramel font-medium">
            Rest, Naturally
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-tight">
            Your best sleep starts tonight.
          </h2>
          <p className="text-sm sm:text-base text-sand font-light">
            30-night trial. Free shipping. Extra 10% off with {BRAND.couponCode}.
          </p>
          <div className="pt-2">
            <a
              href="#buy-box"
              className="inline-flex items-center justify-center min-h-[50px] px-9 rounded-full bg-cream text-espresso text-xs uppercase tracking-[0.14em] font-semibold hover:bg-sand transition-colors"
            >
              Shop Now
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

