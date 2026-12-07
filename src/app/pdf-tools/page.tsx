import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { CategorizedSection } from '@/components/ToolCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { toolsByCategory } from '@/data/tools';
import { pageUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'PDF Tools — Compress, Merge, Split & Convert',
  description:
    'Browser-based PDF tools: compress to exact KB targets, merge with drag-and-drop ordering, split by thumbnail, images to PDF and PDF to JPG. Zero uploads.',
  alternates: { canonical: pageUrl('/pdf-tools/') },
  openGraph: {
    title: `PDF Tools | ${SITE_NAME}`,
    description: 'Compress to 100KB/200KB/500KB, merge, split, and convert PDFs — all locally in your browser.',
    url: pageUrl('/pdf-tools/'),
  },
};

export default function PdfToolsHubPage() {
  const tools = toolsByCategory('pdf');
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={[{ label: 'PDF Tools' }]} />
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          PDF Tools — Private, Precise, Instant
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
          Hit strict upload limits by compressing a PDF to 100, 200 or 500 KB, merge documents in a chosen order, extract
          pages from a visual thumbnail grid, bundle images into one PDF, or export pages as high-resolution JPGs. pdf.js and
          pdf-lib do the work locally — your documents never reach a server.
        </p>

        <div className="mt-10">
          <CategorizedSection category="pdf" />
        </div>

        <section aria-labelledby="pdf-hub-about" className="card mt-12 p-6">
          <h2 id="pdf-hub-about" className="section-title mb-4">
            How exact-size PDF compression works here
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-slate-600">
            <p>
              Guaranteeing a specific file size requires a measurable dial. This suite rasterizes each page through pdf.js
              onto a canvas, then rebuilds the document as high-quality JPEG pages with jsPDF — and binary-searches the JPEG
              quality (and, for aggressive targets, the render scale) until the total size lands at or just under your
              limit. The result panel always tells you when this rasterization happened, and files that already fit are
              passed through byte-for-byte so nothing is degraded needlessly.
            </p>
            <p>
              Merge and split take the opposite approach: they never re-encode anything. Pages are copied with pdf-lib, so
              fonts, vectors and scanned images survive exactly as they were. That matters for contracts, certificates and
              anything you later print — the output is a faithful reordering or subset of the original pages, produced
              entirely in your browser without a single upload.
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
              { '@type': 'ListItem', position: 2, name: 'PDF Tools', item: pageUrl('/pdf-tools/') },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'PDF tools',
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
