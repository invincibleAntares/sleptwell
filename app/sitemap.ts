import type { MetadataRoute } from "next";
import { BUSINESS_INFO } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BUSINESS_INFO.siteUrl;
  const routes = [
    "",
    "/product",
    "/about",
    "/contact",
    "/faq",
    "/shipping-policy",
    "/refund-policy",
    "/privacy-policy",
    "/terms-and-conditions",
    "/track-order",
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date("2026-11-27"),
    changeFrequency: route === "/product" || route === "" ? "weekly" : "monthly",
    priority: route === "/product" ? 1 : route === "" ? 0.9 : 0.6,
  }));
}

