"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BRAND, IMAGES, PRODUCT, formatINR } from "@/lib/config";
import { PLACEHOLDER_REVIEWS } from "@/lib/reviews";
import { useStore } from "@/components/StoreProvider";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, StarsRow } from "@/components/Icons";

export function LandingSections() {
  const { addToCart, copyCouponCode, showToast } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [email, setEmail] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [emailError, setEmailError] = useState("");

  const featuredReviews = BRAND.SHOW_PLACEHOLDER_REVIEWS ? PLACEHOLDER_REVIEWS.slice(0, 3) : [];
  const showCustomersBadge = BRAND.totalCustomers >= BRAND.minCustomersToShow;

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Oops, that email doesn't look right. Mind checking it?");
      return;
    }
    setEmailError("");
    setRevealed(true);
    setEmail("");
    showToast("Code SLEEP10 unlocked!", "success");
  };

  return (
    <>
      {/* 1. Full-Screen Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden border-b border-sand">
        <img
          src={IMAGES.heroLifestyle}
          alt="Calm Japanese-inspired bedroom with a SleptWell neck-support pillow"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-cream/90 via-cream/70 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36 w-full">
          <div className="max-w-xl space-y-7">
            {showCustomersBadge && (
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white-warm/80 backdrop-blur-sm border border-sand/60 text-xs font-medium text-espresso shadow-sm">
                <span className="w-2 h-2 rounded-full bg-moss animate-pulse" />
                <span>{BRAND.totalCustomers.toLocaleString("en-IN")}+ sleepers across India</span>
              </div>
            )}

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[5.5rem] font-medium text-espresso leading-[1.04] tracking-tight">
              {BRAND.tagline}
            </h1>

            <p className="text-base sm:text-lg text-brown/90 font-light leading-relaxed max-w-md">
              Most pillows sit 12–15 cm high, pushing your head forward all night. We make one
              lower, firmer Japanese-style pillow so your neck can finally rest level.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              <Link
                href="/product"
                className="min-h-[52px] px-9 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center hover:bg-brown hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
              >
                Shop the Pillow
              </Link>
              <a
                href="#why-sleptwell"
                className="min-h-[52px] px-9 rounded-full border border-espresso/80 text-espresso text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center hover:bg-espresso hover:text-cream transition-all duration-300"
              >
                Why SleptWell
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brand Story */}
      <section
        id="brand-story"
        className="py-20 lg:py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-sand shadow-[0_14px_40px_rgba(59,42,32,0.10)] bg-beige aspect-[5/4]">
              <img
                src={IMAGES.brandStory}
                alt="Two SleptWell pillows stacked in a cozy evening bedroom"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
              Our Story
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-espresso leading-tight">
              Why Japanese pillows are so low
            </h2>
            <p className="text-base text-brown leading-relaxed">
              In Japan, traditional <em>makura</em> pillows aren&apos;t giant fluffy clouds. They&apos;re
              intentionally lower and steadier, built to cradle the curve of your neck rather than
              prop your chin up toward your chest.
            </p>
            <p className="text-base text-brown leading-relaxed">
              We spent months testing contours until we landed on one honest, universal OEM shape
              with a breathable cotton cover you can actually wash every week.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-semibold text-espresso hover:text-caramel transition-colors"
              >
                Read the full story
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lifestyle Image Band */}
      <section className="relative h-[40vh] sm:h-[50vh] lg:h-[60vh] overflow-hidden reveal">
        <img
          src="/3.png"
          alt="Woman sleeping peacefully on a SleptWell contour pillow in a Japanese-style bedroom"
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cream/60 via-transparent to-cream/30" aria-hidden="true" />
        <div className="absolute bottom-6 sm:bottom-10 left-0 right-0 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-espresso/80 font-medium">
            Designed for the way you actually sleep
          </p>
        </div>
      </section>

      {/* 3. Featured Product Card + 4. Benefit Icons */}
      <section
        id="why-sleptwell"
        className="py-20 lg:py-32 bg-beige/50 border-y border-sand reveal"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="rounded-3xl bg-white-warm border border-sand shadow-[0_16px_48px_rgba(59,42,32,0.10)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-beige border border-sand/60 aspect-[5/4] shadow-inner">
              <img
                src={IMAGES.mainProduct}
                alt="Side profile of the SleptWell Japanese Neck-Support Pillow showing its dual-height curve on warm linen bedding"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-beige border border-sand text-[11px] uppercase tracking-[0.12em] text-brown font-medium">
                One Universal OEM Size
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
                {PRODUCT.name}
              </h2>
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl font-semibold text-espresso">
                  {formatINR(PRODUCT.price)}
                </span>
                <span className="text-sm text-brown/70 line-through">
                  {formatINR(PRODUCT.compareAtPrice)}
                </span>
                <span className="text-xs text-moss font-medium">
                  10% off with {BRAND.couponCode}
                </span>
              </div>
              <p className="text-sm text-brown leading-relaxed">
                Two heights built into one pillow: an 11 cm edge for side sleeping and a 9 cm edge
                for back sleeping. Designed for comfort, with a 30-night sleep trial.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    addToCart(
                      {
                        key: PRODUCT.id,
                        id: PRODUCT.id,
                        name: PRODUCT.name,
                        variant: PRODUCT.variantLabel,
                        price: PRODUCT.price,
                        image: IMAGES.mainProduct,
                      },
                      1,
                      true
                    )
                  }
                  className="min-h-[48px] px-7 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-semibold hover:bg-beige transition-colors cursor-pointer"
                >
                  Add to Bag
                </button>
                <Link
                  href="/product"
                  className="min-h-[48px] px-7 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-brown transition-colors"
                >
                  See Full Details
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: "Neck alignment",
                desc: "Supports natural neck alignment instead of propping your chin up.",
              },
              {
                title: "Cooler sleep",
                desc: "Ventilated core and combed cotton don't trap heat like thick foam.",
              },
              {
                title: "Two heights in one",
                desc: "Flip between 11 cm and 9 cm depending on how you sleep.",
              },
              {
                title: "Washable cover",
                desc: "Unzip the cotton cover and toss it in your cold wash.",
              },
            ].map((benefit) => (
              <div
                key={benefit.title}
                className="p-6 rounded-2xl bg-white-warm border border-sand space-y-2.5 hover:shadow-[0_8px_24px_rgba(59,42,32,0.08)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <span className="w-9 h-9 rounded-full bg-beige border border-sand flex items-center justify-center text-caramel">
                  <CheckIcon className="w-4 h-4" />
                </span>
                <h3 className="font-serif text-2xl font-medium text-espresso">{benefit.title}</h3>
                <p className="text-sm text-brown leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Testimonials Slider (only shown if placeholder reviews are enabled) */}
      {featuredReviews.length > 0 && (
        <section className="py-16 lg:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
              Real Notes
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
              How people are sleeping
            </h2>
          </div>

          <div className="rounded-2xl bg-white-warm border border-sand p-8 sm:p-10 shadow-[0_10px_30px_rgba(59,42,32,0.06)] text-center space-y-5">
            <div className="flex justify-center">
              <StarsRow rating={featuredReviews[slideIdx].rating} className="w-4 h-4" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl text-espresso leading-snug max-w-2xl mx-auto">
              &ldquo;{featuredReviews[slideIdx].body}&rdquo;
            </p>
            <div className="text-xs uppercase tracking-[0.12em] text-brown">
              {featuredReviews[slideIdx].name} · {featuredReviews[slideIdx].city}
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((i) => (i - 1 + featuredReviews.length) % featuredReviews.length)
                }
                aria-label="Previous review"
                className="w-10 h-10 rounded-full border border-sand flex items-center justify-center text-espresso hover:border-espresso cursor-pointer"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((i) => (i + 1) % featuredReviews.length)}
                aria-label="Next review"
                className="w-10 h-10 rounded-full border border-sand flex items-center justify-center text-espresso hover:border-espresso cursor-pointer"
              >
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 6. Instagram-style Photo Grid */}
      <section className="py-16 lg:py-24 bg-beige/40 border-t border-sand reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-caramel font-medium mb-1.5">
                @sleptwell.in
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-espresso">
                Calm bedrooms, no clutter
              </h2>
            </div>
            <Link
              href="/product#reviews"
              className="text-xs uppercase tracking-[0.14em] text-espresso hover:text-caramel underline underline-offset-4 transition-colors"
            >
              Read sleeper reviews →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {IMAGES.instagramGrid.map((img) => (
              <Link
                key={img.id}
                href="/product"
                className="rounded-2xl overflow-hidden border border-sand/60 bg-white-warm aspect-square group shadow-[0_4px_16px_rgba(59,42,32,0.06)] hover:shadow-[0_8px_28px_rgba(59,42,32,0.12)] transition-shadow duration-300"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Newsletter Signup Banner */}
      <section className="py-20 lg:py-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center reveal">
        <div className="rounded-3xl bg-beige border border-sand p-8 sm:p-14 space-y-6 shadow-[0_14px_40px_rgba(59,42,32,0.06)]">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
            First Order Welcome
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
            Take 10% off your first pillow
          </h2>
          <p className="text-sm text-brown max-w-md mx-auto">
            Pop your email below to unlock the code. We only write when we have something useful to
            share.
          </p>

          {revealed ? (
            <div className="inline-flex flex-col sm:flex-row items-center gap-3 px-6 py-4 rounded-2xl bg-white-warm border border-caramel">
              <span className="text-sm text-espresso">
                Your code:{" "}
                <strong className="font-semibold tracking-wider text-caramel">
                  {BRAND.couponCode}
                </strong>
              </span>
              <button
                type="button"
                onClick={copyCouponCode}
                className="px-4 py-1.5 rounded-full bg-espresso text-cream text-xs font-medium hover:bg-brown cursor-pointer"
              >
                Copy Code
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-1"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="flex-1 min-h-[46px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[46px] px-7 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold hover:bg-brown transition-colors cursor-pointer"
              >
                Reveal 10% Off
              </button>
            </form>
          )}
          {emailError && <p className="text-xs text-clay">{emailError}</p>}
        </div>
      </section>
    </>
  );
}
