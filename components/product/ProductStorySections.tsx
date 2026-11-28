"use client";

import React, { useState } from "react";
import { IMAGES, PRODUCT } from "@/lib/config";
import { CheckIcon } from "@/components/Icons";

const SLEEP_POSITIONS = [
  {
    id: "back",
    label: "Back Sleeper",
    recommended: "Use the 9 cm lower edge",
    tip: "It tucks gently under your neck so your chin stays level instead of dipping toward your chest.",
    image: IMAGES.sleepPositions.back,
    lifestyle: "/3.png",
  },
  {
    id: "side",
    label: "Side Sleeper",
    recommended: "Use the 11 cm higher edge",
    tip: "Fills the space between your ear and outer shoulder so your head doesn't tilt down.",
    image: IMAGES.sleepPositions.side,
    lifestyle: "/7.png",
  },
  {
    id: "combo",
    label: "Combination",
    recommended: "Flip between 9 cm & 11 cm",
    tip: "The gentle dip in the middle lets you turn from back to side without waking up to fluff.",
    image: IMAGES.sleepPositions.stomach,
    lifestyle: "/9.png",
  },
] as const;

export function ProductStorySections() {
  const [activeTab, setActiveTab] = useState<"back" | "side" | "combo">("back");

  return (
    <>
      {/* Minimal 4-Pillar Strip */}
      <section className="bg-beige border-y border-sand py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { title: "Neck Alignment", sub: "Supports natural curve" },
            { title: "9 cm & 11 cm", sub: "Two heights in one pillow" },
            { title: "Breathable", sub: "Cooler than thick foam" },
            { title: "Washable Cover", sub: "Zips off in seconds" },
          ].map((item) => (
            <div key={item.title} className="space-y-1">
              <p className="font-serif text-xl sm:text-2xl font-medium text-espresso">
                {item.title}
              </p>
              <p className="text-xs text-brown">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Japanese pillows are so low + Honest Things to Know */}
      <section
        id="features"
        className="py-14 lg:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 reveal"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-sand shadow-[0_14px_40px_rgba(59,42,32,0.10)] bg-beige aspect-[5/4]">
              <img
                src={IMAGES.features.contour}
                alt="Studio shot of the SleptWell pillow showing its dual-height wave curve"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
              Why It&apos;s Shaped Like This
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-espresso leading-tight">
              Why Japanese pillows are so low
            </h2>
            <p className="text-sm sm:text-base text-brown leading-relaxed">
              Most regular pillows sit 12 to 15 cm high, which pushes your head forward all night
              and leaves your neck working overtime. We lowered the profile to 9 cm on one side and
              11 cm on the other so your head rests level with your spine.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-espresso">
              {[
                "Supports natural neck alignment for back and side sleepers",
                "Holds its shape through the night instead of flattening out",
                "Breathable cotton outer cover zips off for a cold wash",
              ].map((b) => (
                <li key={b} className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-beige border border-sand flex items-center justify-center text-caramel shrink-0">
                    <CheckIcon className="w-3 h-3" />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-brown/80 pt-1">
              Individual results vary. Not a medical device.
            </p>
          </div>
        </div>

        {/* Honest "Things to know before you buy" + "Who this pillow is NOT for" */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-beige/75 border border-sand space-y-3">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
              Honest Notes
            </p>
            <h3 className="font-serif text-2xl font-medium text-espresso">
              Things to know before you buy
            </h3>
            <ul className="space-y-2.5 text-sm text-brown leading-relaxed">
              <li>
                <strong className="text-espresso">Give it 1 to 2 weeks:</strong> If you&apos;re used
                to a tall, puffy pillow, a lower contour feels unusual for the first few nights
                while your neck settles.
              </li>
              <li>
                <strong className="text-espresso">It&apos;s firmer than fiberfill:</strong> Your head
                won&apos;t sink to the mattress—that steady support is what keeps your neck level.
              </li>
              <li>
                <strong className="text-espresso">30-night trial:</strong> If it still doesn&apos;t
                feel right after two weeks, send it back for a full refund.
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white-warm border border-sand space-y-3">
            <p className="text-xs uppercase tracking-[0.12em] text-brown font-medium">
              Straight Talk
            </p>
            <h3 className="font-serif text-2xl font-medium text-espresso">
              Who this pillow is NOT for
            </h3>
            <ul className="space-y-2.5 text-sm text-brown leading-relaxed">
              <li>
                <strong className="text-espresso">Cloud-soft pillow fans:</strong> If you love
                scrunching a super soft feather pillow under your arm, this will feel too structured.
              </li>
              <li>
                <strong className="text-espresso">Strict stomach sleepers:</strong> Sleeping flat on
                your stomach usually works better with an almost-flat 4–5 cm pillow.
              </li>
              <li>
                <strong className="text-espresso">Expecting a medical cure:</strong> It&apos;s
                designed for comfort and natural posture, not to treat medical neck conditions.
              </li>
            </ul>
          </div>
        </div>

        {/* Sleep Position Guide */}
        <div id="sleep-guide" className="pt-8 border-t border-sand space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-1">
                Sleep Guide
              </p>
              <h2 className="font-serif text-3xl font-medium text-espresso">
                Which edge should you face toward your neck?
              </h2>
            </div>
            <div
              role="tablist"
              aria-label="Sleep positions"
              className="inline-flex p-1 rounded-full bg-beige border border-sand self-start"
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
                    className={`min-h-[38px] px-4 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      active ? "bg-espresso text-cream" : "text-brown hover:text-espresso"
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SLEEP_POSITIONS.map((pos) => {
              const highlighted = activeTab === pos.id;
              return (
                <div
                  key={pos.id}
                  onClick={() => setActiveTab(pos.id)}
                  className={`rounded-2xl p-5 border transition-all duration-250 cursor-pointer ${
                    highlighted
                      ? "bg-white-warm border-caramel shadow-[0_10px_30px_rgba(59,42,32,0.08)]"
                      : "bg-beige/50 border-sand opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="rounded-xl overflow-hidden bg-beige mb-4 aspect-[5/4] border border-sand/60 shadow-[0_4px_16px_rgba(59,42,32,0.06)]">
                    <img
                      src={pos.lifestyle}
                      alt={pos.label}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-espresso">{pos.label}</h3>
                  <p className="text-xs uppercase tracking-[0.1em] text-caramel font-medium mt-0.5">
                    {pos.recommended}
                  </p>
                  <p className="text-sm text-brown mt-2 leading-relaxed">{pos.tip}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Specs, Box Contents & Moved Detail Cards */}
      <section className="py-14 lg:py-20 bg-beige/60 border-y border-sand reveal">

        {/* Full-Width Lifestyle Break */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="relative rounded-3xl overflow-hidden aspect-[21/9] shadow-[0_14px_40px_rgba(59,42,32,0.10)]">
            <img
              src="/7.png"
              alt="Woman sleeping peacefully on her side with a SleptWell pillow"
              loading="lazy"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-espresso/40 via-transparent to-transparent" aria-hidden="true" />
            <div className="absolute bottom-6 sm:bottom-8 left-6 sm:left-10">
              <p className="text-xs uppercase tracking-[0.16em] text-cream/80 font-medium mb-1">Side Sleeper Favourite</p>
              <p className="font-serif text-2xl sm:text-3xl text-cream font-medium">The 11 cm edge bridges your shoulder gap.</p>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { label: "Dimensions", value: PRODUCT.dimensions },
                { label: "Weight", value: PRODUCT.weight },
                { label: "Outer Cover", value: "Breathable Combed Cotton" },
                { label: "Care", value: "Machine-washable outer cover" },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="p-4 rounded-2xl bg-white-warm border border-sand"
                >
                  <p className="text-[11px] uppercase tracking-[0.12em] text-brown">{spec.label}</p>
                  <p className="text-sm font-medium text-espresso mt-1">{spec.value}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 p-6 rounded-2xl bg-white-warm border border-sand space-y-3">
              <p className="text-[11px] uppercase tracking-[0.12em] text-caramel font-medium">
                In the box
              </p>
              <ul className="space-y-2 text-sm text-espresso">
                {[
                  "1 × SleptWell OEM Neck-Support Pillow",
                  "1 × Removable Washable Outer Cover",
                  "1 × Care & Sleep Position Card",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckIcon className="w-4 h-4 text-caramel shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-sand">
            {[
              {
                title: "Design & Support",
                body: "Dual-height wave contour: place the 11 cm edge under your neck for side sleeping, or flip to the 9 cm edge for back sleeping.",
              },
              {
                title: "Materials & Care",
                body: "Unzip the combed-cotton cover and wash cold on a gentle cycle, then line dry. Spot-clean the inner core if needed.",
              },
              {
                title: "Shipping & Trial",
                body: "Ships in 24 hours (3–5 day delivery across India). Comes with a 30-night sleep trial and simple 7-day pickup returns.",
              },
            ].map((info) => (
              <div
                key={info.title}
                className="p-6 rounded-2xl bg-white-warm border border-sand space-y-2"
              >
                <h3 className="font-serif text-xl font-medium text-espresso">{info.title}</h3>
                <p className="text-sm text-brown leading-relaxed">{info.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
