import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    // Required for pdfjs-dist in browser bundles
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
