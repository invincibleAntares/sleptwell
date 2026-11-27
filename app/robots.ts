import type { MetadataRoute } from "next";
import { BUSINESS_INFO } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/checkout", "/order-success", "/order-failed"],
    },
    sitemap: `${BUSINESS_INFO.siteUrl}/sitemap.xml`,
  };
}

