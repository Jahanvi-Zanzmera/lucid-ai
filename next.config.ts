import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "buck-lucid-ai.s3-accelerate.amazonaws.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "buck-lucid-ai.s3.us-west-2.amazonaws.com",
        pathname: "**",
      },
    ],
    // Cache optimized images for 60 seconds
    minimumCacheTTL: 60,
    // Configure allowed quality values for image optimization
    qualities: [25, 50, 75, 95, 100],
  },
  devIndicators: false
};

export default nextConfig;


