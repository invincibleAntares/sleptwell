"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import {
  BagIcon,
  CloseIcon,
  CrescentMoonIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "@/components/Icons";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/product" },
  { label: "Why SleepWell", href: "/product#features" },
  { label: "Reviews", href: "/product#reviews" },
  { label: "FAQ", href: "/product#faq" },
];

export function Header() {
  const pathname = usePathname();
  const { totalItems, openCart, openSearch, openAccount, announcementDismissed } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky z-40 transition-all duration-300 border-b border-sand/80 bg-cream/90 backdrop-blur-md ${
          announcementDismissed ? "top-0" : "top-10"
        } ${scrolled ? "py-2.5 shadow-[0_6px_24px_rgba(59,42,32,0.06)]" : "py-4"}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-espresso hover:text-caramel transition-colors cursor-pointer"
            >
              <MenuIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Left: Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 text-espresso hover:text-brown transition-colors"
          >
            <CrescentMoonIcon className="w-5 h-5 text-caramel" />
            <span className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight">
              SleepWell
            </span>
          </Link>

          {/* Center: Navigation Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/product" && pathname === "/product";
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm tracking-wide transition-colors duration-200 ${
                    isActive
                      ? "text-espresso font-medium underline underline-offset-8 decoration-caramel decoration-2"
                      : "text-brown hover:text-espresso"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search SleepWell"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-espresso hover:bg-beige transition-colors cursor-pointer"
            >
              <SearchIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={openAccount}
              aria-label="Account"
              className="hidden sm:flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full text-espresso hover:bg-beige transition-colors cursor-pointer"
            >
              <UserIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag with ${totalItems} items`}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-espresso hover:bg-beige transition-colors cursor-pointer"
            >
              <BagIcon className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-espresso text-cream text-[11px] font-medium flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Slide-in Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-espresso/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] h-full bg-cream border-r border-sand flex flex-col justify-between p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-sand">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 text-espresso"
                >
                  <CrescentMoonIcon className="w-5 h-5 text-caramel" />
                  <span className="font-serif text-2xl font-semibold">SleepWell</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-beige text-espresso cursor-pointer"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-2">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[48px] flex items-center px-3 rounded-xl text-base text-espresso hover:bg-beige transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="pt-6 border-t border-sand space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAccount();
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-full border border-espresso text-espresso text-sm font-medium hover:bg-beige transition-colors cursor-pointer"
              >
                <UserIcon className="w-4 h-4" />
                Account & Orders
              </button>
              <Link
                href="/product"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-center rounded-full bg-espresso text-cream text-sm font-medium hover:bg-brown transition-colors"
              >
                Shop the Pillow
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

