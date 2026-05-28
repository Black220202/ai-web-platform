/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@ai-web-platform/shared', '@ai-web-platform/core'],
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'framer-motion'],
  },
  images: {
    domains: ['localhost'],
  },
};

module.exports = nextConfig;
