import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    '/': ['./app/home.html'],
  },
};

export default nextConfig;
