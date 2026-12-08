import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: "/:path((?!api/).*)", destination: "/index.html" }],
    };
  },
};

export default nextConfig;
