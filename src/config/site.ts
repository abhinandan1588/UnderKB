/**
 * Centralized brand configuration — the single source of truth for the site
 * name, domain and tagline. Every other file imports from here (via
 * `src/lib/site.ts` helpers) so a rebrand is a one-file change.
 */
export const siteConfig = {
  name: 'UnderKB',
  // Must be the URL the site is actually served from: canonicals, sitemap and
  // robots.txt are all built from it.
  domain: 'https://underkb.abhitechno.workers.dev',
  tagline: 'Free Online Image & PDF Compressor, Resizer & Converter to Exact KB',
  description:
    'Compress images and PDFs to an exact KB target, resize exam photos, merge, split and convert — 100% in your browser. Files never leave your device.',
} as const;

export type SiteConfig = typeof siteConfig;
