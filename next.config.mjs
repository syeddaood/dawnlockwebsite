/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: true,
  experimental: {
    // Inline the (small, ~28 KB) global stylesheet into each page's <head>
    // instead of a render-blocking <link>, removing one round trip before
    // first paint.
    inlineCss: true,
  },
  poweredByHeader: false,
  images: {
    // On Cloudflare (OpenNext, no Images binding) the /_next/image optimizer
    // does not resize or convert anything: it returns the original file, and
    // without Cache-Control or ETag, so browsers download it again on every
    // visit. Linking the files directly serves the same bytes with an ETag.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      // The prebuilt pages and text files. Serving them from the Worker's
      // page cache (see open-next.config.ts) would add
      // "stale-while-revalidate" to this header, which lets a browser use a
      // saved copy before checking for a newer one. This keeps the header
      // as it was.
      ...["/", "/features", "/privacy", "/blog", "/blog/:slug", "/llms.txt"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "s-maxage=31536000" }],
      })),
    ];
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
