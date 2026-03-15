import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // --- Base Path ---
  // Serve the app under a sub-path (e.g. https://example.com/app)
  // basePath: "/app",
  // --- Trailing Slash ---
  // Append trailing slash to all routes (e.g. /about -> /about/)
  // trailingSlash: true,
  // --- Environment Variables ---
  // Inline env vars available on the client side via process.env.XXX
  // env: {
  //   NEXT_PUBLIC_API_URL: "https://api.example.com",
  // },
  // --- Images ---
  // Configure allowed remote image sources
  // Note: vinext does not perform build-time image optimization
  // images: {
  //   remotePatterns: [
  //     {
  //       protocol: "https",
  //       hostname: "**.example.com",
  //     },
  //   ],
  // },
  // --- Redirects ---
  // async redirects() {
  //   return [
  //     {
  //       source: "/old-page",
  //       destination: "/new-page",
  //       permanent: true,
  //     },
  //   ]
  // },
  // --- Rewrites ---
  // async rewrites() {
  //   return [
  //     {
  //       source: "/api/:path*",
  //       destination: "https://api.example.com/:path*",
  //     },
  //   ]
  // },
  // --- Custom Headers ---
  // async headers() {
  //   return [
  //     {
  //       source: "/(.*)",
  //       headers: [
  //         { key: "X-Content-Type-Options", value: "nosniff" },
  //         { key: "X-Frame-Options", value: "DENY" },
  //         { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  //       ],
  //     },
  //   ]
  // },
}

export default nextConfig
