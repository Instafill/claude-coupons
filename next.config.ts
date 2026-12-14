import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Google profile photos, stored on sign-in so a contributors or claimers list can
      // show real faces later.
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/**" },
    ],
  },
  // The giveaway numbers post was first published under this address for a few minutes.
  async redirects() {
    return [{ source: "/blog/claude-pro-giveaway-stats", destination: "/blog/is-claudecoupons-legit", permanent: true }];
  },
};

export default nextConfig;
