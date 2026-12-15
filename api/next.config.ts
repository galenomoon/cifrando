import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  transpilePackages: ["@cifrando/core"],
  outputFileTracingIncludes: {
    "/p/*": ["./public/index.html"],
    "/baixar": ["./public/index.html"],
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: "/:path((?!api/).*)", destination: "/index.html" }],
    };
  },
};

export default nextConfig;
