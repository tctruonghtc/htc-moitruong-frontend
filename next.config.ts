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
        source: "/tracuu/ket-qua/:path*",
        destination: `${TRACUU_ORIGIN}/tracuu/ket-qua/:path*`,
      },
      {
        source: "/api/tracuu/orders",
        destination: `${TRACUU_ORIGIN}/api/tracuu/orders`,
      },
      {
        source: "/api/tracuu/orders/:path*",
        destination: `${TRACUU_ORIGIN}/api/tracuu/orders/:path*`,
      },
      {
        source: "/api/tracuu/extract",
        destination: `${TRACUU_ORIGIN}/api/tracuu/extract`,
      },
      {
        source: "/api/tracuu/webhook/:path*",
        destination: `${TRACUU_ORIGIN}/api/tracuu/webhook/:path*`,
      },
    ];
  },
};

export default nextConfig;
