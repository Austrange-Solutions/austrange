import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**.unsplash.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**.s3.amazonaws.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**.s3.*.amazonaws.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**.cloudfront.net",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "dw9tsoyfcyk5k.cloudfront.net",
        pathname: "**",
      },
    ],
  },
};

export default nextConfig;
