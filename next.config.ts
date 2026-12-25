import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Admin can paste any external image URL for an event; allow optimizing
    // images from any https host rather than maintaining an allowlist.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    formats: ["image/avif", "image/webp"],
    // Uploads get a unique file name, so optimized copies can live long.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
};

export default nextConfig;
