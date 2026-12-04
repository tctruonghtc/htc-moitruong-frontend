import type { NextConfig } from "next";

const TRACUU_ORIGIN = "https://tracuu-app.moitruonghtc.com";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.moitruonghtc.com" },
      { protocol: "https", hostname: "moitruonghtc.com" },
      { protocol: "https", hostname: "www.moitruonghtc.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      // Media WP có thể host subdomain AZDIGI
      { protocol: "https", hostname: "**.azdigihost.com" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/tracuu",
        destination: `${TRACUU_ORIGIN}/tracuu`,
      },
      {
        source: "/tracuu/:path*",
        destination: `${TRACUU_ORIGIN}/tracuu/:path*`,
      },
      {
        source: "/api/tracuu/:path*",
        destination: `${TRACUU_ORIGIN}/api/tracuu/:path*`,
      },
    ];
  },
};

export default nextConfig;
