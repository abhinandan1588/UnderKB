import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-slate-500">
      <Link href="/" className="inline-flex items-center gap-1 hover:text-indigo-600">
        <Home className="h-3.5 w-3.5" aria-hidden />
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1">
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden />
          {item.href ? (
            <Link href={item.href} className="hover:text-indigo-600">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-medium text-slate-700">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
