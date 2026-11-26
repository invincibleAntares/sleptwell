"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BRAND, FILL_OPTIONS, IMAGES, formatINR } from "@/lib/config";
import { REVIEWS_DATA } from "@/lib/reviews";
import { useStore } from "@/components/StoreProvider";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, StarsRow } from "@/components/Icons";

export function LandingSections() {
  const { addToCart, copyCouponCode, showToast } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [email, setEmail] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [emailError, setEmailError] = useState("");

  const featuredReviews = REVIEWS_DATA.slice(0, 3);
  const defaultPillow = FILL_OPTIONS[0];

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Please enter a valid email address.");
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
      <section className="relative min-h-[84vh] flex items-center overflow-hidden border-b border-sand">
        <img
          src={IMAGES.heroLifestyle}
          alt="Minimalist Japanese-inspired bedroom with SleepWell pillow"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-cream/95 via-cream/82 to-beige/45"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 w-full">
          <div className="max-w-xl space-y-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white-warm/90 border border-sand text-xs font-medium text-espresso shadow-xs">
              <span className="text-caramel">★ {BRAND.rating}</span>
              <span className="h-3 w-px bg-sand" aria-hidden="true" />
              <span>{BRAND.happySleepersText}</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium text-espresso leading-[1.06]">
              {BRAND.tagline}
            </h1>

            <p className="text-base sm:text-lg text-brown font-light leading-relaxed max-w-md">
              {BRAND.subTagline} Crafted with natural, breathable materials for quiet, restorative
              nights.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/product"
                className="min-h-[50px] px-8 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.14em] font-semibold inline-flex items-center justify-center hover:bg-brown hover:-translate-y-0.5 transition-all duration-250"
              >
                Shop the Pillow
              </Link>
              <a
                href="#why-sleepwell"
                className="min-h-[50px] px-8 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.14em] font-semibold inline-flex items-center justify-center hover:bg-beige transition-colors"
              >
                Why SleepWell
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brand Story */}
      <section
        id="brand-story"
        className="py-16 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.08)] bg-beige aspect-[5/4]">
              <img
                src={IMAGES.brandStory}
                alt="Inspired by Japanese sleep rituals"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
              Our Philosophy
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-espresso leading-tight">
              Inspired by Japanese sleep rituals
            </h2>
            <p className="text-base text-brown leading-relaxed">
              In Japanese craft, rest is never an afterthought. Traditional <em>makura</em> pillows
              are intentionally lower, firmer, and more breathable than oversized synthetic cushions
              — gently cradling the neck so the body settles effortlessly.
            </p>
            <p className="text-base text-brown leading-relaxed">
              We paired that quiet geometry with 300-thread-count organic cotton and customizable
              natural fill, hand-finished for modern Indian bedrooms.
            </p>
            <div className="pt-2">
              <Link
                href="/product"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-semibold text-espresso hover:text-caramel transition-colors"
              >
                Explore the craftsmanship
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Product Card + 4. Benefit Icons */}
      <section
        id="why-sleepwell"
        className="py-16 lg:py-28 bg-beige/70 border-y border-sand reveal"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Featured Product */}
          <div className="rounded-2xl bg-white-warm border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.08)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 rounded-xl overflow-hidden bg-beige border border-sand/60 aspect-[5/4]">
              <img
                src={IMAGES.gallery[0].src}
                alt="SleepWell Japanese Neck-Support Pillow"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-beige border border-sand text-[11px] uppercase tracking-[0.12em] text-brown font-medium">
                Signature Edition
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
                SleepWell Japanese Neck-Support Pillow
              </h2>
              <div className="flex items-center gap-2.5 text-sm">
                <StarsRow rating={BRAND.rating} className="w-4 h-4" />
                <span className="text-brown">
                  {BRAND.rating} ({BRAND.reviewCount} reviews)
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl font-semibold text-espresso">
                  {formatINR(defaultPillow.price)}
                </span>
                <span className="text-sm text-brown/70 line-through">
                  {formatINR(defaultPillow.compareAtPrice)}
                </span>
                <span className="text-xs text-moss font-medium">
                  Extra 10% off with {BRAND.couponCode}
                </span>
              </div>
              <p className="text-sm text-brown leading-relaxed">
                Available in Low (8 cm), Medium (10 cm), and High (12 cm) heights with your choice
                of Buckwheat Hull, Memory Foam Contour, or Adjustable Mix.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    addToCart(
                      {
                        key: "sleepwell-pillow-medium-buckwheat-oat-beige",
                        id: "sleepwell-pillow",
                        name: "SleepWell Japanese Neck-Support Pillow",
                        variant: "Medium (10 cm) / Buckwheat Hull / Oat Beige",
                        price: defaultPillow.price,
                        image: IMAGES.gallery[0].src,
                      },
                      1,
                      true
                    )
                  }
                  className="min-h-[48px] px-7 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-semibold hover:bg-beige transition-colors cursor-pointer"
                >
                  Quick Add to Cart
                </button>
                <Link
                  href="/product"
                  className="min-h-[48px] px-7 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-brown transition-colors"
                >
                  View Details &amp; Customize
                </Link>
              </div>
            </div>
          </div>

          {/* 4 Benefit Icons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Neck alignment",
                desc: "Contoured loft supports your natural cervical curve.",
              },
              {
                title: "Breathable",
                desc: "Air-channel fill and combed cotton stay cool all night.",
              },
              {
                title: "Adjustable",
                desc: "Add or remove inner fill for your exact comfort height.",
              },
              {
                title: "Washable",
                desc: "Removable outer cotton cover washes clean in minutes.",
              },
            ].map((benefit) => (
              <div
                key={benefit.title}
                className="p-6 rounded-2xl bg-white-warm border border-sand space-y-2.5"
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

      {/* 5. Testimonials Slider */}
      <section className="py-16 lg:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
            Real Sleep Stories
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
            Trusted by 1,500+ calmer mornings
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
            {featuredReviews[slideIdx].name} · {featuredReviews[slideIdx].variant}
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                setSlideIdx((i) => (i - 1 + featuredReviews.length) % featuredReviews.length)
              }
              aria-label="Previous testimonial"
              className="w-10 h-10 rounded-full border border-sand flex items-center justify-center text-espresso hover:border-espresso cursor-pointer"
            >
              <ArrowLeftIcon className="w-4 h-4" />
            </button>
            <div className="flex gap-1.5">
              {featuredReviews.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                    i === slideIdx ? "bg-espresso" : "bg-sand"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => (i + 1) % featuredReviews.length)}
              aria-label="Next testimonial"
              className="w-10 h-10 rounded-full border border-sand flex items-center justify-center text-espresso hover:border-espresso cursor-pointer"
            >
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Instagram-style Photo Grid */}
      <section className="py-14 lg:py-20 bg-beige/60 border-t border-sand reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-1">
                @sleepwell.in
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
                Calm bedrooms, shared daily
              </h2>
            </div>
            <Link
              href="/product#reviews"
              className="text-xs uppercase tracking-[0.12em] text-espresso hover:text-caramel underline underline-offset-4"
            >
              See customer photos
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {IMAGES.instagramGrid.map((img) => (
              <Link
                key={img.id}
                href="/product"
                className="rounded-2xl overflow-hidden border border-sand bg-white-warm aspect-square group"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Newsletter Signup Banner */}
      <section className="py-16 lg:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center reveal">
        <div className="rounded-2xl bg-beige border border-sand p-8 sm:p-12 space-y-5">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
            First Order Welcome
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
            Get 10% off your first order
          </h2>
          <p className="text-sm text-brown max-w-md mx-auto">
            Enter your email to reveal your welcome code and receive calm sleep notes—never spam.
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

