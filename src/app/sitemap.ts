import type { MetadataRoute } from 'next';
import { tools } from '@/data/tools';
import { pageUrl } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: pageUrl('/'), lastModified, changeFrequency: 'daily', priority: 1 },
    { url: pageUrl('/image-tools/'), lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: pageUrl('/pdf-tools/'), lastModified, changeFrequency: 'weekly', priority: 0.9 },
    ...tools.map((tool) => ({
      url: pageUrl(`/${tool.slug}/`),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: tool.priority,
    })),
  ];
}
