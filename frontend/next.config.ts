import path from "node:path";
import type { NextConfig } from "next";

const root = path.resolve(__dirname);

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone, used by the Docker image
  output: "standalone",
  // Keep the frontend as the workspace root: lockfiles higher up in the repo
  // would otherwise make Next resolve modules from there
  outputFileTracingRoot: root,
  turbopack: { root },
};

export default nextConfig;
