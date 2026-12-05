import path from "node:path";
import type { NextConfig } from "next";

const root = path.resolve(__dirname);

// Vercel decides the output layout itself: overriding it makes the deploy look
// for the build files in the wrong folder. These settings are for Docker and local.
const nextConfig: NextConfig = process.env.VERCEL
  ? {}
  : {
      // Self-contained server in .next/standalone, used by the Docker image
      output: "standalone",
      // Keep the frontend as the workspace root
      outputFileTracingRoot: root,
      turbopack: { root },
    };

export default nextConfig;
