import type { NextConfig } from "next";

// GitHub Pages project site lives under /studyhub. The workflow sets this from configure-pages.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/studyhub";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
