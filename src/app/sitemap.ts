import type { MetadataRoute } from "next";
import { db } from "@/server/db";
import { siteUrl } from "@/server/site";

export const dynamic = "force-dynamic";

/** Every page a visitor can read in full without an account. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const topics = await db.grammarTopic.findMany({ where: { isPublished: true, isPremium: false }, orderBy: { order: "asc" }, select: { slug: true } });
  return ["", "/privacy", "/grammar", ...topics.map((t) => `/grammar/${t.slug}`)].map((path) => ({ url: siteUrl(path) }));
}
