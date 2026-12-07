import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ToolWorkspace } from '@/components/tools/ToolWorkspace';
import { ToolSeoContent } from '@/components/seo/ToolSeoContent';
import { RelatedToolsGrid } from '@/components/seo/RelatedToolsGrid';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCategoryLabel, getRelatedTools, getTool, tools } from '@/data/tools';
import { pageUrl, SITE_NAME } from '@/lib/site';

/**
 * NOTE: no `dynamicParams = false` here. With the OpenNext adapter, a request
 * whose incremental-cache lookup misses would be rendered dynamically — setting
 * this to false turned every such miss into an instant 404 ("That tool does not
 * exist") in production. Unknown slugs still 404 correctly via notFound() below.
 */

/** SSG: prerender one static page per entry in tools.ts. */
export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  const url = pageUrl(`/${tool.slug}/`);
  return {
    title: tool.seo.title,
    description: tool.seo.description,
    keywords: tool.seo.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: tool.seo.title,
      description: tool.seo.description,
      url,
      type: 'website',
      siteName: SITE_NAME,
    },
    twitter: {
      card: 'summary',
      title: tool.seo.title,
      description: tool.seo.description,
    },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const related = getRelatedTools(tool);
  const toolUrl = pageUrl(`/${tool.slug}/`);
  const hubUrl = pageUrl(`/${tool.category}-tools/`);

  const webApplicationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    url: toolUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires a modern browser with JavaScript and Canvas support.',
    description: tool.seo.description,
    featureList: tool.content.features.join(', '),
    inLanguage: 'en',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: tool.content.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: pageUrl('/') },
      { '@type': 'ListItem', position: 2, name: getCategoryLabel(tool.category), item: hubUrl },
      { '@type': 'ListItem', position: 3, name: tool.name, item: toolUrl },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <JsonLd data={[webApplicationJsonLd, faqJsonLd, breadcrumbJsonLd]} />

      <Breadcrumbs
        items={[
          { label: getCategoryLabel(tool.category), href: `/${tool.category}-tools/` },
          { label: tool.name },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{tool.seo.h1}</h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-slate-600">{tool.seo.subtitle}</p>
      </header>

      <ToolWorkspace tool={tool} />

      <ToolSeoContent tool={tool} />
      <RelatedToolsGrid tools={related} />
    </div>
  );
}
