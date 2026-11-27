"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const COOKIE_KEY = "sleptwell_cookie_consent_v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(COOKIE_KEY);
        if (!saved) setVisible(true);
      } catch {
        setVisible(true);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const handleChoice = (choice: "accepted" | "essential_only") => {
    try {
      window.localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 rounded-2xl bg-espresso text-cream border border-caramel/40 p-5 shadow-2xl space-y-3"
    >
      <p className="text-xs sm:text-sm text-sand leading-relaxed">
        We use essential cookies to keep your bag working, and optional cookies to see how people
        use the site. Read our{" "}
        <Link href="/privacy-policy" className="underline text-cream hover:text-caramel">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleChoice("accepted")}
          className="min-h-[38px] px-4 rounded-full bg-caramel text-espresso text-xs font-semibold hover:bg-sand transition-colors cursor-pointer"
        >
          Accept all
        </button>
        <button
          type="button"
          onClick={() => handleChoice("essential_only")}
          className="min-h-[38px] px-4 rounded-full border border-sand/40 text-cream text-xs hover:bg-brown/40 transition-colors cursor-pointer"
        >
          Essential only
        </button>
      </div>
    </div>
  );
}

