/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    '/api/**/*': ['./lib/generated/prisma/**/*'],
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
