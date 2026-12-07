'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, FileImage, FileText, Menu, X } from 'lucide-react';
import { toolsByCategory } from '@/data/tools';
import { ToolIcon } from '@/components/ToolIcon';
import { ToolSearch } from './ToolSearch';
import { Logo } from './Logo';

function BrandLogo() {
  return (
    <Link href="/" aria-label="UnderKB home">
      <Logo />
    </Link>
  );
}

function Dropdown({ label, icon, slugs, open, onToggle }: {
  label: string;
  icon: 'image' | 'pdf';
  slugs: ReturnType<typeof toolsByCategory>;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative" onMouseLeave={() => open && onToggle()}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        onMouseEnter={() => !open && onToggle()}
        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      >
        {icon === 'image' ? <FileImage className="h-4 w-4" aria-hidden /> : <FileText className="h-4 w-4" aria-hidden />}
        {label}
        <ChevronDown className="h-3.5 w-3.5" aria-hidden />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 w-[420px] max-w-[92vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
          <div className="grid grid-cols-2 gap-1">
            {slugs.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}/`}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                onClick={onToggle}
              >
                <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-indigo-500" />
                <span className="truncate">{tool.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const [openMenu, setOpenMenu] = useState<'image' | 'pdf' | 'mobile' | null>(null);
  const imageTools = toolsByCategory('image');
  const pdfTools = toolsByCategory('pdf');

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4" aria-label="Main">
        <BrandLogo />
        <div className="hidden items-center md:flex">
          <Dropdown
            label="Image Tools"
            icon="image"
            slugs={imageTools}
            open={openMenu === 'image'}
            onToggle={() => setOpenMenu(openMenu === 'image' ? null : 'image')}
          />
          <Dropdown
            label="PDF Tools"
            icon="pdf"
            slugs={pdfTools}
            open={openMenu === 'pdf'}
            onToggle={() => setOpenMenu(openMenu === 'pdf' ? null : 'pdf')}
          />
        </div>
        <div className="ml-auto hidden w-56 lg:block">
          <ToolSearch />
        </div>
        <button
          type="button"
          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={openMenu === 'mobile'}
          onClick={() => setOpenMenu(openMenu === 'mobile' ? null : 'mobile')}
        >
          {openMenu === 'mobile' ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </nav>

      {openMenu === 'mobile' && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="mb-4">
            <ToolSearch />
          </div>
          {(['image', 'pdf'] as const).map((category) => (
            <div key={category} className="mb-3">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                {category === 'image' ? 'Image Tools' : 'PDF Tools'}
              </p>
              <div className="grid grid-cols-2 gap-1">
                {toolsByCategory(category).map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/${tool.slug}/`}
                    className="truncate rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-indigo-50"
                    onClick={() => setOpenMenu(null)}
                  >
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
