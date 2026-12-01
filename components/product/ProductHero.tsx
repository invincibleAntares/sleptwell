"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BRAND, IMAGES, PRODUCT, formatINR } from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import { trackViewContent } from "@/lib/metaPixel";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, StarsRow } from "@/components/Icons";

export function ProductHero() {
  const { addToCart, goToCheckout, copyCouponCode } = useStore();
  const [quantity, setQuantity] = useState(1);

  const [activeImageSrc, setActiveImageSrc] = useState<string>(IMAGES.gallery[0].src);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [isZooming, setIsZooming] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const mainButtonsRef = useRef<HTMLDivElement | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    trackViewContent({ id: PRODUCT.id, name: PRODUCT.name, price: PRODUCT.price });
  }, []);

  useEffect(() => {
    const el = mainButtonsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleSelectGallery = useCallback((idx: number) => {
    setActiveIndex(idx);
    setActiveImageSrc(IMAGES.gallery[idx].src);
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") handleSelectGallery((activeIndex + 1) % IMAGES.gallery.length);
      if (e.key === "ArrowLeft")
        handleSelectGallery((activeIndex - 1 + IMAGES.gallery.length) % IMAGES.gallery.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, activeIndex, handleSelectGallery]);

  const discountPct = Math.round(
    ((PRODUCT.compareAtPrice - PRODUCT.price) / PRODUCT.compareAtPrice) * 100
  );

  const cartPayload = {
    key: PRODUCT.id,
    id: PRODUCT.id,
    name: PRODUCT.name,
    variant: PRODUCT.variantLabel,
    price: PRODUCT.price,
    image: IMAGES.mainProduct,
  };

  const showCustomersCount = BRAND.totalCustomers >= BRAND.minCustomersToShow;

  return (
    <section id="buy-box" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 lg:pb-24">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-brown flex items-center gap-2">
        <Link href="/" className="hover:text-espresso transition-colors">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-espresso font-medium truncate">{PRODUCT.name}</span>
      </nav>

      {/* Flush Top-and-Bottom Equal-Height Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 lg:items-stretch">
        {/* LEFT (7 cols): Vertical Thumbnails + Large Main Image */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3.5 lg:h-[480px]">
          <div
            className="grid grid-cols-5 sm:flex sm:flex-col sm:justify-between gap-2.5 sm:w-20 shrink-0 sm:h-full"
            role="listbox"
            aria-label="Product gallery thumbnails"
          >
            {IMAGES.gallery.map((item, idx) => {
              const isSelected = activeIndex === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectGallery(idx)}
                  aria-label={`View ${item.label}`}
                  className={`aspect-square sm:aspect-auto sm:flex-1 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    isSelected
                      ? "border-espresso"
                      : "border-sand/70 hover:border-caramel opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>

          <div
            className="relative flex-1 rounded-2xl overflow-hidden bg-beige border border-sand shadow-[0_14px_40px_rgba(59,42,32,0.10)] aspect-[4/3] sm:aspect-auto sm:h-full cursor-zoom-in select-none"
            onClick={() => setLightboxOpen(true)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin(`${x}% ${y}%`);
              setIsZooming(true);
            }}
            onMouseLeave={() => setIsZooming(false)}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(diff) > 45) {
                if (diff < 0) {
                  handleSelectGallery((activeIndex + 1) % IMAGES.gallery.length);
                } else {
                  handleSelectGallery(
                    (activeIndex - 1 + IMAGES.gallery.length) % IMAGES.gallery.length
                  );
                }
              }
              touchStartX.current = null;
            }}
          >
            <img
              src={activeImageSrc}
              alt={IMAGES.gallery[activeIndex]?.alt ?? PRODUCT.name}
              style={{ transformOrigin: zoomOrigin }}
              className={`w-full h-full object-cover transition-transform duration-300 ${
                isZooming ? "md:scale-120" : "scale-100"
              }`}
            />
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-espresso text-cream text-[10px] uppercase tracking-[0.12em] font-medium pointer-events-none">
              Japanese Contour
            </span>
          </div>
        </div>

        {/* RIGHT (5 cols): Flush Top-to-Bottom Balanced Buy Box */}
        <div className="lg:col-span-5 lg:h-[480px] flex flex-col justify-between gap-5">
          <div className="space-y-3.5">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-caramel font-medium">
                Japanese-Style Neck Support
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.1] font-semibold text-espresso">
                {PRODUCT.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm pt-0.5">
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-2 text-espresso hover:text-caramel transition-colors"
                >
                  <StarsRow rating={BRAND.rating} className="w-3.5 h-3.5" />
                  <span className="font-medium">
                    {BRAND.rating} ({BRAND.reviewCount} reviews)
                  </span>
                </a>
                {showCustomersCount && (
                  <>
                    <span className="h-3.5 w-px bg-sand" aria-hidden="true" />
                    <span className="text-brown text-xs sm:text-sm">
                      {BRAND.totalCustomers.toLocaleString("en-IN")}+ happy sleepers
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl font-semibold text-espresso">
                  {formatINR(PRODUCT.price)}
                </span>
                <span className="text-sm text-brown/70 line-through">
                  {formatINR(PRODUCT.compareAtPrice)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-caramel/20 text-brown text-xs font-medium">
                  {discountPct}% OFF
                </span>
              </div>
              <button
                type="button"
                onClick={copyCouponCode}
                className="inline-flex items-center gap-2 text-xs text-moss hover:text-espresso transition-colors cursor-pointer"
              >
                <span>
                  Take 10% off with code <strong className="underline">{BRAND.couponCode}</strong>
                </span>
                <span className="text-brown/70">· Tap to copy</span>
              </button>
            </div>
          </div>

          <p className="text-sm text-brown leading-relaxed py-3 border-y border-sand">
            Most pillows sit 12 to 15 cm high, which pushes your head forward all night. This
            single-size contour (11 cm / 9 cm) supports natural neck alignment without sinking flat.
          </p>

          <div ref={mainButtonsRef} className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-sand bg-white-warm">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-espresso hover:bg-beige rounded-l-full cursor-pointer"
                >
                  -
                </button>
                <span className="px-3.5 text-sm font-medium text-espresso">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-espresso hover:bg-beige rounded-r-full cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(cartPayload, quantity, true)}
                className="flex-1 min-h-[48px] px-6 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.14em] font-semibold hover:bg-beige transition-colors cursor-pointer"
              >
                Add to Bag
              </button>
            </div>

            <button
              type="button"
              onClick={() => goToCheckout([{ ...cartPayload, quantity }])}
              className="w-full min-h-[50px] px-6 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.14em] font-semibold hover:bg-brown hover:-translate-y-0.5 transition-all duration-250 cursor-pointer"
            >
              Buy Now · {formatINR(PRODUCT.price * quantity)}
            </button>

            <p className="text-center text-xs text-brown">
              Free shipping over ₹999 · 30-night trial · 7-day returns
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Bar */}
      {showStickyBar && (
        <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-cream/95 backdrop-blur-md border-t border-sand px-4 py-3 shadow-[0_-8px_24px_rgba(59,42,32,0.08)] flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-brown">OEM Dual-Contour</p>
            <p className="font-serif text-xl font-semibold text-espresso">
              {formatINR(PRODUCT.price)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addToCart(cartPayload, quantity, true)}
              className="min-h-[44px] px-4 rounded-full border border-espresso text-espresso text-xs font-semibold cursor-pointer"
            >
              Add to Bag
            </button>
            <button
              type="button"
              onClick={() => goToCheckout([{ ...cartPayload, quantity }])}
              className="min-h-[44px] px-4 rounded-full bg-espresso text-cream text-xs font-semibold cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-espresso/92 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Product image lightbox"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-cream/15 text-cream flex items-center justify-center hover:bg-cream/25 cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              handleSelectGallery(
                (activeIndex - 1 + IMAGES.gallery.length) % IMAGES.gallery.length
              )
            }
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-cream/15 text-cream flex items-center justify-center hover:bg-cream/25 cursor-pointer"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>

          <div className="max-w-4xl w-full flex flex-col items-center">
            <img
              src={activeImageSrc}
              alt={IMAGES.gallery[activeIndex]?.alt ?? PRODUCT.name}
              className="max-h-[78vh] w-auto rounded-2xl object-contain"
            />
            <p className="mt-3 text-xs uppercase tracking-[0.12em] text-sand">
              {IMAGES.gallery[activeIndex]?.label} ({activeIndex + 1} / {IMAGES.gallery.length})
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSelectGallery((activeIndex + 1) % IMAGES.gallery.length)}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-cream/15 text-cream flex items-center justify-center hover:bg-cream/25 cursor-pointer"
          >
            <ArrowRightIcon className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  );
}
