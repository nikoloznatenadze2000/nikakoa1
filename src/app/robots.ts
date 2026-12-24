import type { MetadataRoute } from "next";
import { siteUrl } from "@/server/site";

// The address of the site is known when it runs, not when it is built.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/invite/"] }, sitemap: siteUrl("/sitemap.xml") };
}
