/** @type {import('next').NextConfig} */
const nextConfig = {
  // NOTE: no `output: 'export'` — the Cloudflare deploy uses the OpenNext
  // adapter (@opennextjs/cloudflare), which requires a normal server build.
  // All 29 routes are still fully prerendered (generateStaticParams + no
  // dynamic APIs), so serving stays static-fast; `.open-next/assets` holds
  // the prerendered HTML for the CDN.
  // Stable URLs (foo/index.html served at /foo/) — matches the adapter's
  // default auto-trailing-slash asset handling.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
