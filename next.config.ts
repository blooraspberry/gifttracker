import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Default to the fake-data demo so real data is never exposed by accident.
    NEXT_PUBLIC_DEMO_MODE:
      process.env.NEXT_PUBLIC_DEMO_MODE === "false" ? "false" : "true",
  },
};

export default nextConfig;
