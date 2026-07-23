import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Admin can paste any external image URL for an event; allow optimizing
    // images from any https host rather than maintaining an allowlist.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
