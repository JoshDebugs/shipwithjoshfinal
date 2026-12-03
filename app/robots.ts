import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /life/lab is a development-only preview; /api only takes the roadmap's dev saves
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/life/lab"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
