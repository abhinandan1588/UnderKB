/** @type {import('next').NextConfig} */
const nextConfig = {
  // Full static export: every route is prerendered HTML, deployable to
  // Vercel, Cloudflare Pages, GitHub Pages or any static file host.
  output: 'export',
  // Stable URLs on static hosts (foo/index.html served at /foo/).
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
