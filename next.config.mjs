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
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
