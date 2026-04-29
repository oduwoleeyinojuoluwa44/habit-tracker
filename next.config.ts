import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Force Next.js to ignore parent lockfiles and stay inside this folder
  experimental: {
    turbo: {
      root: 'C:/Users/BAMITALE/downloads/habit-tracker-pwa',
    },
  },
};

export default nextConfig;
