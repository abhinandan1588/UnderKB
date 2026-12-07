/**
 * Site URL helpers. Brand identity lives in `src/config/site.ts` (single source
 * of truth); this module adds URL building + env override for deployments.
 */
import { siteConfig } from '@/config/site';

export const SITE_NAME = siteConfig.name;
export const SITE_TAGLINE = siteConfig.tagline;
export const SITE_DESCRIPTION = siteConfig.description;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || siteConfig.domain).replace(/\/+$/, '');

/** Absolute URL for a page path, with the trailing slash matching `trailingSlash: true`. */
export function pageUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (p === '/' || p.endsWith('/') || p.includes('.')) return `${SITE_URL}${p}`;
  return `${SITE_URL}${p}/`;
}

/** Absolute URL for non-page assets (sitemap.xml, robots.txt, favicon). */
export function assetUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export const categoryHub = (category: 'image' | 'pdf'): string =>
  category === 'image' ? '/image-tools/' : '/pdf-tools/';
