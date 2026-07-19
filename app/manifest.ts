import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Learn 2 Love — Wellness Community for Women in Indonesia",
    short_name: "Learn 2 Love",
    description:
      "A warm wellness community for women in Indonesia to move, reflect, connect, and grow together.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff9ee",
    theme_color: "#a02553",
    orientation: "portrait-primary",
    lang: "en-ID",
    categories: ["wellness", "lifestyle", "community"],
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
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
