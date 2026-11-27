"use client";

import React, { useState } from "react";
import { FAQ_ITEMS, type FaqCategory } from "@/lib/config";
import { ChevronDownIcon } from "@/components/Icons";

const CATEGORIES: ("All" | FaqCategory)[] = [
  "All",
  "Product",
  "Sizing and Height",
  "Orders and Shipping",
  "Returns",
  "Payments",
  "Care",
];

export function FaqClient() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | FaqCategory>("All");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const items =
    selectedCategory === "All"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedCategory(cat);
                setOpenIdx(0);
              }}
              className={`min-h-[40px] px-4 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-espresso text-cream border-espresso"
                  : "bg-white-warm text-espresso border-sand hover:border-brown"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-sand border-y border-sand">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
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
    </div>
  );
}

