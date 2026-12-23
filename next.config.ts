import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Type errors must fail the build. There is no ESLint setup in this project yet.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
