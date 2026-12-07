import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["firebase-admin"],
  async redirects() {
    return [
      { source: "/explore", destination: "/categories", permanent: false },
      { source: "/articles/how-to-rank-on-google", destination: "/articles", permanent: false },
      { source: "/articles/free-saas-directories-backlinks-2026", destination: "/articles", permanent: false },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/best-saas-directories/download/best-saas-directories.xlsx",
        destination: "/best-saas-directories/download",
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
