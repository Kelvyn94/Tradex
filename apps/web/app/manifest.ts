import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "TRADEX | Trading Intelligence Platform",
    short_name: "TRADEX",
    description: "Market context, trading performance and risk intelligence in one workspace.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#07111E",
    theme_color: "#07111E",
    categories: ["finance", "productivity"],
    icons: [
      { src: "/tradex-app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/tradex-app-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/tradex-app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  };
}
