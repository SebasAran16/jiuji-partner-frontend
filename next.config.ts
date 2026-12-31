import type { NextConfig } from "next";

// Set by `./jjp start --phone`.
const phoneHost = process.env.PHONE_HOST;

const nextConfig: NextConfig = {
  allowedDevOrigins: ['dev.jiujipartner.com', ...(phoneHost ? [phoneHost] : [])],
  async rewrites() {
    // In phone mode the browser reaches the API through this server.
    if (process.env.NEXT_PUBLIC_API_URL !== '/backend') return [];
    const api = process.env.API_URL_INTERNAL;
    return [
      { source: '/backend/:path*', destination: `${api}/:path*` },
      // Bull Board loads its own files from /admin/queues.
      { source: '/admin/queues/:path*', destination: `${api}/admin/queues/:path*` },
    ];
  },
};

export default nextConfig;
