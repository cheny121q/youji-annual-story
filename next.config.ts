import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  distDir: process.env.NEXT_STATIC_OUTPUT ?? ".next",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  devIndicators: false,
  images: { unoptimized: true },
  productionBrowserSourceMaps: false,
};

export default config;
