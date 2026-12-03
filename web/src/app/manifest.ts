import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/content/site";
import { BASE_PATH } from "@/lib/paths";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "EVENTS HUB",
    description: "Exhibition stand design and build for Syrian and international shows.",
    start_url: `${BASE_PATH}/`,
    scope: `${BASE_PATH}/`,
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: `${BASE_PATH}/assets/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${BASE_PATH}/assets/og/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${BASE_PATH}/assets/og/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
