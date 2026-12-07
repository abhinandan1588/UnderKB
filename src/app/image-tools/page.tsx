import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { CategorizedSection } from '@/components/ToolCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { toolsByCategory } from '@/data/tools';
import { pageUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Image Tools — Compress, Resize & Convert in Your Browser',
  description:
    'All browser-based image tools: exact-KB compressors, px/cm/mm resizing, format conversion and exam photo presets. No uploads — files never leave your device.',
  alternates: { canonical: pageUrl('/image-tools/') },
  openGraph: {
    title: `Image Tools | ${SITE_NAME}`,
    description: 'Compress to exact KB, resize with DPI control, convert formats — 100% in your browser.',
    url: pageUrl('/image-tools/'),
  },
};

export default function ImageToolsHubPage() {
  const tools = toolsByCategory('image');
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={[{ label: 'Image Tools' }]} />
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Image Tools — All Private, All Instant
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
          Compress photos to an exact KB target, resize by pixels or physical units with DPI control, convert between JPG,
          PNG and WebP, and prepare exam or ID photos with official presets. Everything below runs on your device through
          the Canvas API — no upload, no queue, no watermark.
        </p>

        <div className="mt-10">
          <CategorizedSection category="image" />
        </div>

        <section aria-labelledby="image-hub-about" className="card mt-12 p-6">
          <h2 id="image-hub-about" className="section-title mb-4">
            Why browser-based image processing?
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-slate-600">
            <p>
              Traditional image optimizers send your photos to a server farm. That means waiting for uploads on slow
              connections, trusting someone else with family photos and identity documents, and hitting artificial daily
              limits. A browser-based pipeline changes the model completely: the moment you drop a file, it is decoded into
              memory by your own device, transformed on a canvas element, and handed straight back as a download. There is
              no round-trip at all, which is why the tools here finish in seconds even on mobile data.
            </p>
            <p>
              Precision is the second pillar. The compressors on this page do not guess with a fixed quality slider — they
              binary-search JPEG and WebP quality levels, and only scale dimensions when quality alone cannot reach your
              target. That is how a 413 × 531 px passport photo reliably lands between 20 and 50 KB while staying sharp.
              Exam presets go further and lock the crop box to the official aspect ratio, so head position, DPI and file
              size are all compliant in one pass.
            </p>
          </div>
        </section>
      </div>

      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: pageUrl('/') },
              { '@type': 'ListItem', position: 2, name: 'Image Tools', item: pageUrl('/image-tools/') },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Image tools',
            itemListElement: tools.map((tool, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: tool.name,
              url: pageUrl(`/${tool.slug}/`),
            })),
          },
        ]}
      />
    </>
  );
}
