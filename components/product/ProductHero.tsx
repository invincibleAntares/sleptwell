"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BRAND,
  COLOR_OPTIONS,
  ColorOption,
  FILL_OPTIONS,
  FillOption,
  HEIGHT_OPTIONS,
  HeightOption,
  IMAGES,
  formatINR,
} from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  FlamePeopleIcon,
  StarsRow,
  TagIcon,
} from "@/components/Icons";

export function ProductHero() {
  const { addToCart, openCheckout, copyCouponCode } = useStore();

  const [selectedHeight, setSelectedHeight] = useState<HeightOption>(HEIGHT_OPTIONS[1]);
  const [selectedFill, setSelectedFill] = useState<FillOption>(FILL_OPTIONS[0]);
  const [selectedColor, setSelectedColor] = useState<ColorOption>(COLOR_OPTIONS[0]);
  const [quantity, setQuantity] = useState(1);

  // Gallery & Lightbox
  const [activeImageSrc, setActiveImageSrc] = useState<string>(IMAGES.gallery[0].src);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [isZooming, setIsZooming] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Height Quiz Modal
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizPosition, setQuizPosition] = useState<"side" | "back" | "stomach">("side");
  const [quizShoulder, setQuizShoulder] = useState<"narrow" | "average" | "broad">("average");

  // Pincode check
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<{ ok: boolean; text: string } | null>(null);

  // Accordions
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");

  // Sticky mobile bar visibility
  const mainButtonsRef = useRef<HTMLDivElement | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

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

  // Keyboard navigation for lightbox & quiz modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxOpen) {
        if (e.key === "Escape") setLightboxOpen(false);
        if (e.key === "ArrowRight") handleSelectGallery((activeIndex + 1) % IMAGES.gallery.length);
        if (e.key === "ArrowLeft")
          handleSelectGallery(
            (activeIndex - 1 + IMAGES.gallery.length) % IMAGES.gallery.length
          );
      } else if (quizOpen && e.key === "Escape") {
        setQuizOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, quizOpen, activeIndex, handleSelectGallery]);

  const handleSelectColor = (color: ColorOption) => {
    setSelectedColor(color);
    const variantImg = IMAGES.colorVariants[color.id];
    if (variantImg) {
      setActiveImageSrc(variantImg);
    }
  };

  const discountPct = Math.round(
    ((selectedFill.compareAtPrice - selectedFill.price) / selectedFill.compareAtPrice) * 100
  );
  const effectiveCouponPrice = Math.round(selectedFill.price * (1 - BRAND.couponDiscountRate));

  const variantLabel = `${selectedHeight.label} / ${selectedFill.label} / ${selectedColor.label}`;
  const cartPayload = {
    key: `sleepwell-pillow-${selectedHeight.id}-${selectedFill.id}-${selectedColor.id}`,
    id: "sleepwell-pillow",
    name: "SleepWell Japanese Neck-Support Pillow",
    variant: variantLabel,
    price: selectedFill.price,
    image: IMAGES.colorVariants[selectedColor.id] || IMAGES.gallery[0].src,
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      setPincodeResult({ ok: false, text: "Please enter a valid 6-digit Indian pincode." });
      return;
    }
    setPincodeResult({
      ok: true,
      text: `Delivery in 3-5 days to ${clean} · Free shipping over ₹999`,
    });
  };

  const recommendedHeightId: HeightOption["id"] =
    quizPosition === "stomach"
      ? "low"
      : quizPosition === "side" && quizShoulder === "broad"
      ? "high"
      : quizPosition === "side" && quizShoulder === "average"
      ? "high"
      : "medium";
  const recommendedHeight =
    HEIGHT_OPTIONS.find((h) => h.id === recommendedHeightId) ?? HEIGHT_OPTIONS[1];

  const stockPercent = Math.max(
    8,
    Math.min(100, Math.round((BRAND.stockRemaining / BRAND.stockTotal) * 100))
  );

  return (
    <section id="buy-box" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 lg:pb-24">
      {/* A) Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-brown flex items-center gap-2">
        <Link href="/" className="hover:text-espresso transition-colors">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/product" className="hover:text-espresso transition-colors">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-espresso font-medium truncate">
          SleepWell Japanese Neck-Support Pillow
        </span>
      </nav>

      {/* B) Product Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* LEFT: Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {/* Thumbnail Strip */}
          <div
            className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto no-scrollbar md:w-20 shrink-0 pb-1 md:pb-0"
            role="listbox"
            aria-label="Product gallery thumbnails"
          >
            {IMAGES.gallery.map((item, idx) => {
              const isSelected = activeImageSrc === item.src && activeIndex === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectGallery(idx)}
                  aria-label={`View ${item.label}`}
                  aria-selected={isSelected}
                  className={`relative w-18 h-18 md:w-20 md:h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    isSelected
                      ? "border-espresso shadow-sm"
                      : "border-sand/70 hover:border-caramel opacity-80 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {item.type === "video" && (
                    <span className="absolute inset-0 bg-espresso/30 flex items-center justify-center">
                      <span className="w-7 h-7 rounded-full bg-cream/95 text-espresso flex items-center justify-center text-[10px] pl-0.5">
                        ▶
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Main Image Stage */}
          <div
            className="relative flex-1 rounded-2xl overflow-hidden bg-beige border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.08)] aspect-[5/4] cursor-zoom-in select-none"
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
              alt={IMAGES.gallery[activeIndex]?.alt ?? "SleepWell Pillow"}
              style={{ transformOrigin: zoomOrigin }}
              className={`w-full h-full object-cover transition-transform duration-300 ${
                isZooming ? "md:scale-125" : "scale-100"
              }`}
            />

            {/* Corner Badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
              <span className="px-3.5 py-1 rounded-full bg-espresso text-cream text-[11px] uppercase tracking-[0.12em] font-medium">
                Bestseller
              </span>
              <span className="px-3.5 py-1 rounded-full bg-white-warm/95 border border-sand text-espresso text-[11px] uppercase tracking-[0.1em] font-medium">
                10% OFF with {BRAND.couponCode}
              </span>
            </div>

            <span className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-cream/90 border border-sand text-[11px] text-brown pointer-events-none">
              Tap to expand · {activeIndex + 1}/{IMAGES.gallery.length}
            </span>
          </div>
        </div>

        {/* RIGHT: Sticky Product Info */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-caramel font-medium mb-2">
              Japanese-Style Neck Support
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] font-semibold text-espresso">
              SleepWell Japanese Neck-Support Pillow
            </h1>

            {/* Rating Row */}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <a
                href="#reviews"
                className="inline-flex items-center gap-2 text-espresso hover:text-caramel transition-colors"
              >
                <StarsRow rating={BRAND.rating} className="w-4 h-4" />
                <span className="font-medium">
                  {BRAND.rating} ({BRAND.reviewCount} reviews)
                </span>
              </a>
              <span className="h-4 w-px bg-sand" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 text-brown">
                <FlamePeopleIcon className="w-4 h-4 text-caramel" />
                {BRAND.happySleepersText}
              </span>
            </div>
          </div>

          {/* Price Block */}
          <div className="space-y-3 pt-1">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-3xl sm:text-4xl font-semibold text-espresso">
                {formatINR(selectedFill.price)}
              </span>
              <span className="text-base text-brown/70 line-through">
                {formatINR(selectedFill.compareAtPrice)}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-caramel/20 text-brown text-xs font-semibold tracking-wide">
                {discountPct}% OFF
              </span>
            </div>

            {/* Coupon Highlight Card */}
            <div className="p-3.5 rounded-2xl border border-dashed border-caramel bg-beige/70 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm text-espresso font-medium flex items-center gap-1.5">
                  <TagIcon className="w-4 h-4 text-caramel shrink-0" />
                  Use code <span className="font-semibold">{BRAND.couponCode}</span> for an extra
                  10% off at checkout
                </p>
                <p className="text-xs text-moss font-medium pl-5">
                  Effective price with coupon: {formatINR(effectiveCouponPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={copyCouponCode}
                className="shrink-0 min-h-[36px] px-3.5 rounded-full bg-white-warm border border-sand text-xs font-medium text-espresso hover:border-espresso transition-colors cursor-pointer"
              >
                Copy
              </button>
            </div>
          </div>

          {/* Short Description + 4 Icon Highlights */}
          <div className="space-y-3 pt-1 border-t border-sand">
            <p className="text-sm text-brown leading-relaxed pt-3">
              Crafted with a gentle Japanese cervical curve and breathable natural materials,
              SleepWell cradles your head at the right height so your neck can finally unwind.
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs text-espresso">
              {[
                "Supports natural neck alignment",
                "Breathable and cool",
                "Height-adjustable loft",
                "Washable cotton cover",
              ].map((bullet) => (
                <div key={bullet} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-beige border border-sand flex items-center justify-center text-caramel shrink-0">
                    <CheckIcon className="w-3 h-3" />
                  </span>
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Variant Selectors */}
          <div className="space-y-4 pt-2 border-t border-sand">
            {/* Height */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-[0.12em] text-brown font-medium">
                  Height: <strong className="text-espresso">{selectedHeight.label}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setQuizOpen(true)}
                  className="text-xs text-caramel hover:text-espresso underline underline-offset-4 cursor-pointer"
                >
                  Not sure? Find your height
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {HEIGHT_OPTIONS.map((h) => {
                  const active = selectedHeight.id === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setSelectedHeight(h)}
                      className={`min-h-[44px] px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? "bg-espresso text-cream border-espresso"
                          : "bg-white-warm text-espresso border-sand hover:border-brown"
                      }`}
                    >
                      {h.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fill Type */}
            <div>
              <span className="block text-xs uppercase tracking-[0.12em] text-brown font-medium mb-2">
                Fill Type: <strong className="text-espresso">{selectedFill.label}</strong>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {FILL_OPTIONS.map((f) => {
                  const active = selectedFill.id === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFill(f)}
                      className={`min-h-[48px] px-3.5 py-2 rounded-2xl text-left border transition-all cursor-pointer ${
                        active
                          ? "bg-espresso text-cream border-espresso"
                          : "bg-white-warm text-espresso border-sand hover:border-brown"
                      }`}
                    >
                      <div className="text-xs font-medium">{f.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? "text-sand" : "text-brown"
                        }`}
                      >
                        {formatINR(f.price)}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs text-brown">{selectedFill.description}</p>
            </div>

            {/* Cover Color */}
            <div>
              <span className="block text-xs uppercase tracking-[0.12em] text-brown font-medium mb-2">
                Cover Color: <strong className="text-espresso">{selectedColor.label}</strong>
              </span>
              <div className="flex items-center gap-3">
                {COLOR_OPTIONS.map((c) => {
                  const active = selectedColor.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectColor(c)}
                      aria-label={`Select cover color ${c.label}`}
                      title={c.label}
                      className={`w-10 h-10 rounded-full p-0.5 border-2 transition-all cursor-pointer ${
                        active ? "border-espresso scale-105" : "border-sand hover:border-brown"
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-espresso/15"
                        style={{ backgroundColor: c.swatchHex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity + Action Buttons */}
          <div ref={mainButtonsRef} className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-[0.12em] text-brown font-medium">
                Qty
              </span>
              <div className="inline-flex items-center rounded-full border border-sand bg-white-warm">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-espresso hover:bg-beige rounded-l-full cursor-pointer"
                >
                  -
                </button>
                <span className="px-4 text-sm font-medium text-espresso">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-espresso hover:bg-beige rounded-r-full cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => addToCart(cartPayload, quantity, true)}
                className="min-h-[50px] px-6 rounded-full border-2 border-espresso text-espresso text-xs uppercase tracking-[0.14em] font-semibold hover:bg-beige transition-all duration-250 cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => openCheckout([{ ...cartPayload, quantity }])}
                className="min-h-[50px] px-6 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.14em] font-semibold hover:bg-brown hover:-translate-y-0.5 transition-all duration-250 cursor-pointer"
              >
                Buy Now · {formatINR(selectedFill.price * quantity)}
              </button>
            </div>
          </div>

          {/* Trust Badge Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center">
            {[
              "Free shipping",
              "30-night sleep trial",
              "Easy 7-day returns",
              "Secure payment",
            ].map((badge) => (
              <div
                key={badge}
                className="px-2 py-2.5 rounded-xl bg-beige/70 border border-sand/80 text-[11px] font-medium text-espresso"
              >
                {badge}
              </div>
            ))}
          </div>

          {/* Delivery Pincode Check */}
          <div className="p-4 rounded-2xl bg-white-warm border border-sand space-y-2">
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode"
                aria-label="Delivery pincode"
                className="flex-1 min-h-[42px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso placeholder:text-brown/60 focus:border-caramel focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.1em] font-medium hover:bg-espresso hover:text-cream transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>
            {pincodeResult && (
              <p className={`text-xs ${pincodeResult.ok ? "text-moss" : "text-clay"}`}>
                {pincodeResult.text}
              </p>
            )}
          </div>

          {/* Subtle Stock Indicator */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-brown">
              <span>Small-batch availability</span>
              <span className="font-medium text-espresso">
                Only {BRAND.stockRemaining} left in stock
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-sand overflow-hidden">
              <div
                className="h-full bg-caramel rounded-full"
                style={{ width: `${stockPercent}%` }}
              />
            </div>
          </div>

          {/* Accordions */}
          <div className="border-t border-sand divide-y divide-sand">
            {[
              {
                id: "description",
                title: "Description",
                content:
                  "Inspired by traditional Japanese makura sleep pillows, SleepWell uses a balanced cervical contour rather than over-stuffed loft. It gently supports the natural curve of your neck whether you rest on your back or side.",
              },
              {
                id: "materials",
                title: "Materials and Care",
                content:
                  "Outer cover: 100% 300TC combed organic cotton with a concealed YKK zipper—machine-wash cold and line dry. Inner core: Triple-cleaned buckwheat hulls, breathable contour memory foam, or our dual-chamber adjustable mix.",
              },
              {
                id: "shipping",
                title: "Shipping and Returns",
                content:
                  "Dispatched within 24 hours with free pan-India shipping on orders above ₹999 (₹79 below). Enjoy a 30-night sleep trial and effortless 7-day returns.",
              },
            ].map((acc) => {
              const isOpen = openAccordion === acc.id;
              return (
                <div key={acc.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenAccordion(isOpen ? null : acc.id)}
                    className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-espresso hover:text-caramel transition-colors cursor-pointer"
                  >
                    <span>{acc.title}</span>
                    <ChevronDownIcon
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-brown leading-relaxed">{acc.content}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Bar */}
      {showStickyBar && (
        <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-cream/95 backdrop-blur-md border-t border-sand px-4 py-3 shadow-[0_-8px_24px_rgba(59,42,32,0.08)] flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-brown">{selectedHeight.cm} · {selectedFill.label}</p>
            <p className="font-serif text-xl font-semibold text-espresso">
              {formatINR(selectedFill.price)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addToCart(cartPayload, quantity, true)}
              className="min-h-[44px] px-4 rounded-full border border-espresso text-espresso text-xs font-semibold cursor-pointer"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => openCheckout([{ ...cartPayload, quantity }])}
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
              alt={IMAGES.gallery[activeIndex]?.alt ?? "SleepWell Pillow"}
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

      {/* Height Finder Modal Quiz */}
      {quizOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Find your ideal pillow height"
        >
          <div
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
            onClick={() => setQuizOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-cream border border-sand p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-sand">
              <h2 className="font-serif text-2xl font-medium text-espresso">
                Find Your Ideal Height
              </h2>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                aria-label="Close height finder"
                className="w-10 h-10 rounded-full hover:bg-beige flex items-center justify-center text-espresso cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-brown font-medium mb-2">
                1. Primary sleep position
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["back", "side", "stomach"] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setQuizPosition(pos)}
                    className={`min-h-[42px] rounded-full text-xs capitalize font-medium border cursor-pointer ${
                      quizPosition === pos
                        ? "bg-espresso text-cream border-espresso"
                        : "bg-white-warm text-espresso border-sand"
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-brown font-medium mb-2">
                2. Shoulder width
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["narrow", "average", "broad"] as const).map((sw) => (
                  <button
                    key={sw}
                    type="button"
                    onClick={() => setQuizShoulder(sw)}
                    className={`min-h-[42px] rounded-full text-xs capitalize font-medium border cursor-pointer ${
                      quizShoulder === sw
                        ? "bg-espresso text-cream border-espresso"
                        : "bg-white-warm text-espresso border-sand"
                    }`}
                  >
                    {sw}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-beige border border-sand space-y-1">
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-semibold">
                Recommended for you
              </p>
              <p className="font-serif text-2xl text-espresso">{recommendedHeight.label}</p>
              <p className="text-xs text-brown">{recommendedHeight.note}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedHeight(recommendedHeight);
                setQuizOpen(false);
              }}
              className="w-full min-h-[46px] rounded-full bg-espresso text-cream text-sm font-medium hover:bg-brown transition-colors cursor-pointer"
            >
              Select {recommendedHeight.label}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

