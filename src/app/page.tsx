import Link from 'next/link';
import { ShieldCheck, Sparkles, Timer, Zap } from 'lucide-react';
import { CategorizedSection } from '@/components/ToolCard';
import { ToolSearch } from '@/components/layout/ToolSearch';
import { JsonLd } from '@/components/seo/JsonLd';
import { getTool } from '@/data/tools';
import { SITE_NAME } from '@/lib/site';
import { pageUrl } from '@/lib/site';

const POPULAR_SLUGS = ['compress-image-to-50kb', 'compress-pdf-to-100kb', 'ssc-photo-signature-resizer', 'merge-pdf'];

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Private by architecture',
    body: 'Every tool runs inside your browser tab using Canvas, pdf.js and pdf-lib. Your files are never transmitted, stored or logged — disconnect from the internet after loading and it still works.',
  },
  {
    icon: Zap,
    title: 'Exact sizes, not guesses',
    body: 'Our KB-targeted tools binary-search quality and dimensions until the file lands at or just under your limit — 20KB, 50KB, 100KB, 200KB, 500KB or any custom size.',
  },
  {
    icon: Timer,
    title: 'No queues, no timers',
    body: 'There is nothing artificial to wait for: no upload bar, no countdown, no watermark, no sign-up. Drop a file and the download is ready in seconds.',
  },
];

export default function HomePage() {
  const popular = POPULAR_SLUGS.map((slug) => getTool(slug)).filter(Boolean);

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 text-center sm:py-20">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            100% client-side • nothing ever uploads
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Every Image &amp; PDF Tool. Zero Uploads.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Compress to an exact KB, resize exam photos, merge, split and convert — all processed locally on your device,
            instantly and free.
          </p>
          <div className="mx-auto mt-8 max-w-xl">
            <ToolSearch size="lg" />
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {popular.map((tool) => (
              <Link key={tool!.slug} href={`/${tool!.slug}/`} className="chip hover:border-indigo-300 hover:text-indigo-700">
                {tool!.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12">
        <CategorizedSection category="image" />
        <CategorizedSection category="pdf" />

        <section aria-labelledby="why-heading">
          <h2 id="why-heading" className="section-title mb-5">
            Why {SITE_NAME}?
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {TRUST_ITEMS.map((item) => (
              <div key={item.title} className="card p-5">
                <item.icon className="mb-3 h-6 w-6 text-indigo-600" aria-hidden />
                <h3 className="mb-2 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="about-heading" className="card p-6">
          <h2 id="about-heading" className="section-title mb-4">
            A unified toolbox built for privacy and speed
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-slate-600">
            <p>
              Most online file tools work the same way: you upload your document to a server, wait for a processing queue,
              and hope the operator deletes it afterwards. {SITE_NAME} removes that entire risk surface. Each page loads a
              small JavaScript engine that performs the work on your own hardware — the Canvas API handles images, pdf.js
              renders and rebuilds PDF pages, and pdf-lib copies pages losslessly. Because there is no backend, there are no
              accounts, no per-day limits, no artificial delays and no storage copies of your files anywhere.
            </p>
            <p>
              The toolkit is organised around the jobs people actually do. Students preparing SSC, UPSC, PAN or passport
              applications get dedicated resizers with the official dimensions and KB windows preset — crop box locked to
              3.5 × 4.5 cm, output engineered to land inside 20–50 KB. Online sellers get label croppers that convert A4
              shipping sheets into print-ready 4 × 6 inch thermal pages. Everyone else gets precise everyday utilities:
              compress an image to exactly 50 KB, merge twelve PDFs in a chosen order, extract pages 1-3 and 5, or convert a
              scanned document into a JPG at 300 DPI.
            </p>
            <p>
              Tools also chain together. After any operation, the “Continue with…” buttons hand your result straight to the
              next tool in memory — compress an image, convert it to PDF, then squeeze that PDF under 100 KB without ever
              re-uploading anything, because there was never an upload in the first place.
            </p>
          </div>
        </section>
      </div>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Popular tools',
          itemListElement: popular.map((tool, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: tool!.name,
            url: pageUrl(`/${tool!.slug}/`),
          })),
        }}
      />
    </>
  );
}
