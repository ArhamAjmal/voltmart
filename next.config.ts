import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      // Google OAuth profile photos (shown in the navbar user menu)
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // Cloudinary auto-CDN variants
      { protocol: "https", hostname: "*.cloudinary.com" },
    ],
  },
};

export default nextConfig;
