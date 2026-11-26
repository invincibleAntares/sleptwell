"use client";

import React, { useEffect, useState } from "react";
import { ANNOUNCEMENTS } from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import { CloseIcon } from "@/components/Icons";

export function AnnouncementBar() {
  const { announcementDismissed, dismissAnnouncement, copyCouponCode } = useStore();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (announcementDismissed) return;
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
        setVisible(true);
      }, 250);
    }, 4000);
    return () => clearInterval(interval);
  }, [announcementDismissed]);

  if (announcementDismissed) return null;

  return (
    <div
      role="region"
      aria-label="Promotions"
      className="sticky top-0 z-50 h-10 bg-espresso text-cream px-4 flex items-center justify-center text-xs sm:text-sm tracking-wide border-b border-brown/30"
    >
      <div className="max-w-7xl w-full flex items-center justify-center gap-2.5 sm:gap-3 pr-8">
        <p
          className={`truncate transition-opacity duration-250 font-light ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        >
          {ANNOUNCEMENTS[index]}
        </p>
        <button
          type="button"
          onClick={copyCouponCode}
          className="shrink-0 rounded-full border border-sand/40 bg-brown/40 hover:bg-caramel hover:border-caramel px-2.5 py-0.5 text-[11px] uppercase tracking-[0.1em] text-cream transition-colors duration-200 cursor-pointer"
        >
          Copy code
        </button>
      </div>
      <button
        type="button"
        onClick={dismissAnnouncement}
        aria-label="Dismiss announcement"
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2 text-sand hover:text-cream transition-colors cursor-pointer"
      >
        <CloseIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

