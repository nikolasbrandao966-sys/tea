import type { NextConfig } from "next";

/*
 * Build normal (dev / Vercel):  npm run build
 * Export estático (GitHub Pages):
 *   STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/tea npm run build
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  devIndicators: false,
  ...(staticExport
    ? {
        output: "export" as const,
        images: { unoptimized: true },
        ...(basePath ? { basePath, trailingSlash: true } : {}),
      }
    : {}),
};

export default nextConfig;
