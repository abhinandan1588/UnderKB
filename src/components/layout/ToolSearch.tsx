'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { searchTools, type Tool } from '@/data/tools';
import { ToolIcon } from '@/components/ToolIcon';

const QUICK_CHIPS = ['20KB', '50KB', '100KB', 'SSC', 'PAN', 'UPSC', 'Flipkart', 'Merge'];

export function ToolSearch({ size = 'sm', autoFocus = false }: { size?: 'sm' | 'lg'; autoFocus?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchTools(query).slice(0, 8), [query]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const go = useCallback(
    (tool: Tool) => {
      setOpen(false);
      setQuery('');
      router.push(`/${tool.slug}/`);
    },
    [router]
  );

  return (
    <div ref={rootRef} className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-label="Search tools by name or size, e.g. 50kb or SSC"
          placeholder={size === 'lg' ? 'Search a tool or size — try "50kb", "SSC" or "merge"' : 'Search tools…'}
          className={`w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${
            size === 'lg' ? 'h-14 text-base' : 'h-10 text-sm'
          }`}
          value={query}
          autoFocus={autoFocus}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) go(results[0]);
            if (event.key === 'Escape') {
              setOpen(false);
              inputRef.current?.blur();
            }
          }}
        />
      </div>

      {open && query.trim().length > 0 && (
        <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-slate-500">No tool matches “{query}”. Try a size like “100kb” or a name like “merge”.</p>
          ) : (
            results.map((tool) => (
              <button
                key={tool.slug}
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(event) => {
                  event.preventDefault();
                  go(tool);
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-indigo-50"
              >
                <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-indigo-600" />
                <span className="flex-1 truncate text-sm font-medium text-slate-800">{tool.name}</span>
                <span className="chip shrink-0">{tool.category === 'image' ? 'Image' : 'PDF'}</span>
              </button>
            ))
          )}
        </div>
      )}

      {size === 'lg' && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className="chip hover:border-indigo-300 hover:text-indigo-700"
              onClick={() => {
                setQuery(chip);
                setOpen(true);
                inputRef.current?.focus();
              }}
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
