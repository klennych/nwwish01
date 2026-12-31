import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "To Kanmani, From My Heart — 2026 → 2027",
    short_name: "Kanmani 2027",
    description:
      "An interactive cinematic New Year keepsake archive and celebration dedicated to Kanmani.",
    start_url: "/welcome",
    display: "standalone",
    background_color: "#030612",
    theme_color: "#030612",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
