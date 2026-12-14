import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server is opened as 127.0.0.1, so allow that host for dev assets.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
