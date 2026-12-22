import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    useTypeScriptCli: false,
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  images: {
    // Izinkan gambar lokal dari /uploads/
    localPatterns: [
      { pathname: '/uploads/**' },
    ],
    // Nonaktifkan optimasi untuk gambar lokal agar tidak ada masalah
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
