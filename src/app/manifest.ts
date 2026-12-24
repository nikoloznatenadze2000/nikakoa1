import type { MetadataRoute } from "next";

/** Lets a phone or a computer install the site as an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "LinguaPro: ინგლისური ქართულად",
    short_name: "LinguaPro",
    description: "ისწავლე ინგლისური ქართულად, A1-დან C2-მდე.",
    lang: "ka",
    start_url: "/learn",
    scope: "/",
    display: "standalone",
    background_color: "#f3f6fb",
    theme_color: "#1b2f73",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
