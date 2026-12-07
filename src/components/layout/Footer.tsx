import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { toolsByCategory } from '@/data/tools';
import { SITE_NAME, SITE_DESCRIPTION } from '@/lib/site';
import { Logo } from './Logo';

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">{title}</p>
      <ul className="space-y-1.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-slate-600 hover:text-indigo-600">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const imageTools = toolsByCategory('image');
  const pdfTools = toolsByCategory('pdf');
  const examTools = imageTools.filter((tool) => tool.engineType === 'photo-preset');
  const shopTools = pdfTools.filter((tool) => tool.engineType === 'label-cropper');

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link href="/" aria-label="UnderKB home">
              <Logo />
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">{SITE_DESCRIPTION}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4" aria-hidden />
              Files never leave your device
            </p>
          </div>
          <FooterColumn
            title="Image Tools"
            links={imageTools.slice(0, 8).map((tool) => ({ href: `/${tool.slug}/`, label: tool.name }))}
          />
          <FooterColumn
            title="PDF Tools"
            links={pdfTools.slice(0, 8).map((tool) => ({ href: `/${tool.slug}/`, label: tool.name }))}
          />
          <FooterColumn
            title="Exam & ID Photos"
            links={examTools.map((tool) => ({ href: `/${tool.slug}/`, label: tool.name }))}
          />
          <FooterColumn
            title="E-Commerce Sellers"
            links={shopTools.map((tool) => ({ href: `/${tool.slug}/`, label: tool.name }))}
          />
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All processing happens locally in your browser.</p>
          <p>
            No uploads · No accounts · <span className="text-slate-500">Powered by Canvas, pdf.js & pdf-lib</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
