"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";

export function FloatingWidgets() {
  const { toasts } = useStore();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium shadow-lg border transition-all ${
              toast.tone === "error"
                ? "bg-clay text-cream border-clay"
                : "bg-espresso text-cream border-caramel/40"
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>

      {/* Floating Right Action Stack */}
      <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end gap-3">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="w-11 h-11 rounded-full bg-white-warm border border-sand text-espresso shadow-[0_10px_30px_rgba(59,42,32,0.12)] flex items-center justify-center hover:bg-beige transition-all duration-250 cursor-pointer"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
              <path d="M10 15V5M5 9l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        <a
          href="https://wa.me/919999999999?text=Hi%20SleepWell%2C%20I%20have%20a%20question%20about%20the%20pillow."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with SleepWell on WhatsApp"
          className="h-11 px-4 rounded-full bg-espresso text-cream border border-caramel/30 shadow-[0_10px_30px_rgba(59,42,32,0.18)] flex items-center gap-2 text-xs font-medium hover:bg-brown transition-all duration-250"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-4 h-4 text-caramel">
            <path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 20.5l1.5-5.3A8.5 8.5 0 1 1 21 11.5Z" strokeLinejoin="round" />
          </svg>
          <span className="hidden sm:inline">Sleep Concierge</span>
        </a>
      </div>
    </>
  );
}

