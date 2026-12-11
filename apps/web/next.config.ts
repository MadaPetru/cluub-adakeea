import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  transpilePackages: ["@club-adakeea/pos"],
  turbopack: {
    root: path.join(__dirname, "../.."),
  },
};

export default nextConfig;
