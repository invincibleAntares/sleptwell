"use client";

import React, { useState } from "react";
import { BRAND, IMAGES } from "@/lib/config";
import { ArrowRightIcon, CheckIcon, CrossIcon } from "@/components/Icons";

const PROBLEM_SOLUTIONS = [
  {
    problem: "Waking up with a stiff neck",
    solution: "Balanced cervical curve supports natural neck alignment all night",
  },
  {
    problem: "Pillow too high or too flat",
    solution: "Choose 8 cm, 10 cm, or 12 cm loft—and fine-tune the inner fill at home",
  },
  {
    problem: "Overheating at night",
    solution: "Air-channel buckwheat hulls and 300TC cotton keep airflow steady",
  },
  {
    problem: "Pillow losing shape in weeks",
    solution: "Dense, resilient fill holds its supportive contour for years",
  },
];

const FEATURE_ROWS = [
  {
    eyebrow: "01 · Ergonomic Geometry",
    title: "Japanese-inspired contour",
    description:
      "Traditional western pillows often prop the head too high. Our lower, contoured profile follows the natural curve of your neck so your shoulders stay relaxed.",
    bullets: [
      "Low-profile cervical cradle",
      "Supports natural neck alignment",
      "Gentle transition for back & side sleepers",
    ],
    image: IMAGES.features.contour,
    alt: "Japanese-inspired contour pillow profile",
  },
  {
    eyebrow: "02 · Thermal Comfort",
    title: "Breathable natural fill",
    description:
      "Heat and humidity disrupt deep rest. Whether you pick airy buckwheat hulls or ventilated contour foam, air circulates freely through the core.",
    bullets: [
      "Passive airflow channels",
      "Moisture-wicking organic cotton",
      "Cool to the touch in Indian summers",
    ],
    image: IMAGES.features.breathable,
    alt: "Breathable combed cotton weave",
  },
  {
    eyebrow: "03 · Tailored Loft",
    title: "Adjustable height",
    description:
      "Every body is different. Unzip the inner chamber to add or remove fill in seconds until the loft feels effortlessly right for your frame.",
    bullets: [
      "Fine-tune height at home",
      "Available in Low, Medium & High",
      "Zero sagging or clumping",
    ],
    image: IMAGES.features.adjustable,
    alt: "Adjustable inner chambers",
  },
  {
    eyebrow: "04 · Effortless Hygiene",
    title: "Soft, washable cover",
    description:
      "Wrapped in 300-thread-count combed cotton with a hidden zipper, the outer cover slips off cleanly for weekly machine washing.",
    bullets: [
      "100% combed cotton outer shell",
      "Concealed snag-free zipper",
      "Pre-washed for immediate softness",
    ],
    image: IMAGES.features.washable,
    alt: "Minimalist serene bedroom with washable cover",
  },
];

const SLEEP_POSITIONS = [
  {
    id: "back",
    label: "Back Sleeper",
    recommended: "Low (8 cm) or Medium (10 cm)",
    tip: "Keep your chin level with your chest—never tilted forward.",
    image: IMAGES.sleepPositions.back,
  },
  {
    id: "side",
    label: "Side Sleeper",
    recommended: "High (12 cm) or Medium (10 cm)",
    tip: "Fill the gap between your ear and outer shoulder for neutral posture.",
    image: IMAGES.sleepPositions.side,
  },
  {
    id: "stomach",
    label: "Stomach Sleeper",
    recommended: "Low (8 cm)",
    tip: "Use the lowest loft to avoid straining your lower neck.",
    image: IMAGES.sleepPositions.stomach,
  },
] as const;

const COMPARISON_ROWS = [
  { feature: "Neck alignment", sleepwell: "Balanced cervical support", regular: "Flat or over-elevated" },
  { feature: "Breathability", sleepwell: "High airflow natural core", regular: "Traps heat & humidity" },
  { feature: "Adjustable height", sleepwell: "Yes (3 sizes + customizable)", regular: "Fixed loft" },
  { feature: "Lifespan", sleepwell: "3–5 years", regular: "6–12 months" },
  { feature: "Washable cover", sleepwell: "Removable 300TC cotton", regular: "Often non-removable" },
  { feature: "Sleep trial", sleepwell: "30-night trial", regular: "No trial" },
];

export function ProductStorySections() {
  const [activeTab, setActiveTab] = useState<"back" | "side" | "stomach">("back");

  return (
    <>
      {/* C) As Seen / Trusted Strip */}
      <section className="bg-beige border-y border-sand py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { value: "1.5k+", label: "Happy Sleepers" },
            { value: `${BRAND.rating} ★`, label: "Average Rating" },
            { value: "30-Night", label: "Sleep Trial" },
            { value: "Free", label: "Shipping Over ₹999" },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="font-serif text-3xl sm:text-4xl font-semibold text-espresso">
                {stat.value}
              </p>
              <p className="text-xs uppercase tracking-[0.12em] text-brown">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* D) What It Solves */}
      <section className="py-14 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-3">
            Designed for Comfort
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-espresso leading-tight">
            Finally, a pillow that fits your neck, not the other way around.
          </h2>
        </div>

        <div className="space-y-4">
          {PROBLEM_SOLUTIONS.map((row) => (
            <div
              key={row.problem}
              className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center"
            >
              <div className="md:col-span-5 p-5 rounded-2xl bg-beige/70 border border-sand flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-full bg-cream border border-sand flex items-center justify-center text-clay shrink-0">
                  <CrossIcon className="w-4 h-4" />
                </span>
                <p className="text-sm font-medium text-espresso">{row.problem}</p>
              </div>

              <div className="md:col-span-1 flex justify-center text-caramel">
                <ArrowRightIcon className="w-5 h-5 rotate-90 md:rotate-0" />
              </div>

              <div className="md:col-span-5 p-5 rounded-2xl bg-white-warm border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.06)] flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-full bg-moss/15 flex items-center justify-center text-moss shrink-0">
                  <CheckIcon className="w-4 h-4" />
                </span>
                <p className="text-sm text-espresso">{row.solution}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-brown">
          Individual results vary. Not a medical device.
        </p>
      </section>

      {/* E) How It Works / Features */}
      <section
        id="features"
        className="py-14 lg:py-24 bg-beige/60 border-y border-sand"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 lg:space-y-24">
          {FEATURE_ROWS.map((row, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div
                key={row.title}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center reveal"
              >
                <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                  <div className="rounded-2xl overflow-hidden border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.08)] bg-white-warm aspect-[5/4]">
                    <img
                      src={row.image}
                      alt={row.alt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className={`lg:col-span-6 space-y-5 ${reversed ? "lg:order-1" : ""}`}>
                  <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
                    {row.eyebrow}
                  </p>
                  <h3 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
                    {row.title}
                  </h3>
                  <p className="text-base text-brown leading-relaxed">{row.description}</p>
                  <ul className="space-y-2.5 pt-1">
                    {row.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2.5 text-sm text-espresso">
                        <span className="w-5 h-5 rounded-full bg-cream border border-sand flex items-center justify-center text-caramel shrink-0">
                          <CheckIcon className="w-3 h-3" />
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* F) Sleep Position Guide */}
      <section
        id="sleep-guide"
        className="py-14 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
            Sleep Position Guide
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
            Tailored support for every way you rest
          </h2>
          {/* Tab Switcher */}
          <div
            role="tablist"
            aria-label="Sleep positions"
            className="mt-6 inline-flex p-1.5 rounded-full bg-beige border border-sand"
          >
            {SLEEP_POSITIONS.map((pos) => {
              const active = activeTab === pos.id;
              return (
                <button
                  key={pos.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(pos.id)}
                  className={`min-h-[40px] px-5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-espresso text-cream shadow-sm"
                      : "text-brown hover:text-espresso"
                  }`}
                >
                  {pos.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SLEEP_POSITIONS.map((pos) => {
            const highlighted = activeTab === pos.id;
            return (
              <div
                key={pos.id}
                onClick={() => setActiveTab(pos.id)}
                className={`rounded-2xl p-6 border transition-all duration-250 cursor-pointer ${
                  highlighted
                    ? "bg-white-warm border-caramel shadow-[0_10px_30px_rgba(59,42,32,0.08)]"
                    : "bg-beige/50 border-sand opacity-80 hover:opacity-100"
                }`}
              >
                <div className="rounded-xl overflow-hidden bg-beige mb-5 aspect-[5/4] border border-sand/60">
                  <img
                    src={pos.image}
                    alt={pos.label}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-serif text-2xl font-medium text-espresso">{pos.label}</h3>
                <p className="text-xs uppercase tracking-[0.1em] text-caramel font-medium mt-1">
                  Recommended: {pos.recommended}
                </p>
                <p className="text-sm text-brown mt-2.5 leading-relaxed">{pos.tip}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* G) Comparison Table */}
      <section className="py-14 lg:py-24 bg-beige/60 border-y border-sand reveal">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
              The Difference
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
              SleepWell vs. Regular Pillow
            </h2>
          </div>

          <div className="overflow-x-auto pb-2">
            <table className="w-full min-w-[540px] border-collapse rounded-2xl overflow-hidden bg-white-warm border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.06)]">
              <thead>
                <tr className="border-b border-sand text-left">
                  <th className="p-5 text-xs uppercase tracking-[0.12em] text-brown font-medium">
                    Feature
                  </th>
                  <th className="p-5 bg-cream border-t-4 border-caramel text-base font-serif font-semibold text-espresso">
                    SleepWell Pillow
                  </th>
                  <th className="p-5 text-base font-serif font-medium text-brown">
                    Regular Pillow
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/70 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <td className="p-4 sm:p-5 font-medium text-espresso">{row.feature}</td>
                    <td className="p-4 sm:p-5 bg-cream/70 text-espresso">
                      <span className="inline-flex items-center gap-2">
                        <CheckIcon className="w-4 h-4 text-moss shrink-0" />
                        {row.sleepwell}
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-brown">
                      <span className="inline-flex items-center gap-2">
                        <CrossIcon className="w-4 h-4 text-clay/80 shrink-0" />
                        {row.regular}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* H) What's Inside the Box / Specs */}
      <section className="py-14 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
                Specifications
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
                Crafted down to the millimeter
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Dimensions", value: "60 cm × 38 cm (8 / 10 / 12 cm loft)" },
                { label: "Weight", value: "1.6 kg – 2.2 kg (by fill type)" },
                { label: "Cover Material", value: "100% 300TC Combed Organic Cotton" },
                { label: "Fill Material", value: "Buckwheat Hull / Memory Foam / Mix" },
                { label: "Care", value: "Machine-washable outer cover (cold)" },
                { label: "Design", value: "Japanese-inspired, hand-finished in India" },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="p-4 rounded-2xl bg-white-warm border border-sand"
                >
                  <p className="text-xs uppercase tracking-[0.12em] text-brown">{spec.label}</p>
                  <p className="text-sm font-medium text-espresso mt-1">{spec.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-beige border border-sand space-y-4">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
              What&apos;s in the box
            </p>
            <h3 className="font-serif text-2xl font-medium text-espresso">
              Ready for your first calm night
            </h3>
            <ul className="space-y-3 text-sm text-espresso pt-1">
              {[
                "1 × SleepWell Neck-Support Inner Pillow",
                "1 × Pre-fitted Combed Cotton Outer Cover",
                "1 × Extra Adjustment Fill Pouch (for Buckwheat & Mix)",
                "1 × Breathable Cotton Storage Bag & Care Guide",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckIcon className="w-4 h-4 text-caramel mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

