import "server-only";
import type { Metadata } from "next";
import { env } from "./env";

/** Full address of a page of this site. */
export const siteUrl = (path = "") => env().APP_URL.replace(/\/$/, "") + path;

/** Title, description and address for search results and for links shared in messages. */
export function openPage({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const url = siteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "LinguaPro", locale: "ka_GE", type: "article", images: [{ url: siteUrl("/icons/icon-512.png"), width: 512, height: 512 }] },
  };
}
