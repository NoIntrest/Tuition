const normalizeOrigin = (value) => value?.trim().replace(/\/+$/, "");

const backendOrigin =
  normalizeOrigin(process.env.BACKEND_ORIGIN) ||
  normalizeOrigin(process.env.NEXT_PUBLIC_API_URL) ||
  "http://localhost:8000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
      {
        source: "/health",
        destination: `${backendOrigin}/health`,
      },
    ];
  },
};

export default nextConfig;
