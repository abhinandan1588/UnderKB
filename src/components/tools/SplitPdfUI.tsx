'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { baseName } from '@/lib/format';
import { parsePageSelection, renderPageThumbnails, splitPdf, type PageThumb } from '@/lib/engines/pdfEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_PDF, ErrorRow, ProgressRow } from './common';
import type { Tool } from '@/data/tools';

export function SplitPdfUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [file, setFile] = useState<File | null>(null);
  const [thumbs, setThumbs] = useState<PageThumb[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [range, setRange] = useState('');
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [ratio, setRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; extracted: number } | null>(null);
  const [truncated, setTruncated] = useState(false);

  const adopt = useCallback(async (incoming: File) => {
    setFile(incoming);
    setThumbs([]);
    setSelected(new Set());
    setResult(null);
    setError(null);
    setLoading(true);
    try {
      const rendered = await renderPageThumbnails(incoming);
      setThumbs(rendered);
      setTruncated(rendered.length < 60 && rendered.length > 0 ? false : rendered.length === 60);
      setSelected(new Set(rendered.map((thumb) => thumb.pageNum)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read this PDF.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialFile) void adopt(initialFile);
  }, [initialFile, adopt]);

  function toggle(pageNum: number) {
    setSelected((current) => {
      const copy = new Set(current);
      if (copy.has(pageNum)) copy.delete(pageNum);
      else copy.add(pageNum);
      return copy;
    });
  }

  async function extract() {
    if (!file) return;
    setRunning(true);
    setError(null);
    setResult(null);
    setRatio(0);
    try {
      const selection = range.trim() ? parsePageSelection(range, thumbs.length) : { ok: true as const, pages: [...selected].sort((a, b) => a - b) };
      if (!selection.ok) {
        setError(selection.error);
        return;
      }
      const outcome = await splitPdf(file, selection.pages);
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-4">
      {!file && (
        <Dropzone
          accept={ACCEPT_PDF}
          label="Drop a PDF to split"
          hint="Pages render as thumbnails on your device — click to select, or type a range like 1-3, 5."
          onFiles={(files) => void adopt(files[0])}
        />
      )}

      {loading && <ProgressRow phase="Rendering thumbnails" ratio={0.5} />}

      {file && !loading && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-secondary" onClick={() => setSelected(new Set(thumbs.map((thumb) => thumb.pageNum)))}>
              Select All
            </button>
            <button type="button" className="btn-secondary" onClick={() => setSelected(new Set())}>
              Clear
            </button>
            <input
              type="text"
              className="field-input max-w-[200px]"
              placeholder="Range e.g. 1-3, 5"
              aria-label="Page range like 1-3, 5"
              value={range}
              onChange={(event) => setRange(event.target.value)}
            />
            <span className="text-sm text-slate-500">
              {range.trim() ? 'Using range' : `${selected.size} of ${thumbs.length} pages selected`}
            </span>
            <button type="button" className="btn-secondary ml-auto" onClick={() => { setFile(null); setThumbs([]); setResult(null); }}>
              Choose Another
            </button>
          </div>

          <div className="grid max-h-[380px] grid-cols-3 gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2 sm:grid-cols-5">
            {thumbs.map((thumb) => {
              const isSelected = selected.has(thumb.pageNum);
              return (
                <button
                  key={thumb.pageNum}
                  type="button"
                  onClick={() => toggle(thumb.pageNum)}
                  aria-pressed={isSelected}
                  className={`group relative overflow-hidden rounded-lg border-2 bg-white p-1 transition ${
                    isSelected ? 'border-indigo-600' : 'border-transparent hover:border-slate-300'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb.dataUrl} alt={`Page ${thumb.pageNum} thumbnail`} className="w-full" />
                  <span
                    className={`absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-white/90 text-slate-500 border border-slate-300'
                    }`}
                  >
                    {thumb.pageNum}
                  </span>
                </button>
              );
            })}
          </div>
          {truncated && <p className="text-xs text-slate-500">Preview shows the first 60 pages; use the range field for later pages.</p>}

          <button type="button" className="btn-primary" onClick={() => void extract()} disabled={running || (selected.size === 0 && !range.trim())}>
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Extracting…
              </>
            ) : (
              <>
                Extract {range.trim() ? 'Range' : `${selected.size} Page${selected.size === 1 ? '' : 's'}`}
              </>
            )}
          </button>
        </div>
      )}

      {running && <ProgressRow phase="Extracting pages" ratio={0.7} />}
      {error && <ErrorRow message={error} />}

      {result && file && (
        <ResultPanel
          inputs={[{ name: file.name, size: file.size }]}
          outputs={[{ name: `${baseName(file.name)}-extract.pdf`, blob: result.blob }]}
          stats={[{ label: 'Pages extracted', value: String(result.extracted) }]}
          category="pdf"
          fromSlug={tool.slug}
          onReset={() => {
            setFile(null);
            setThumbs([]);
            setResult(null);
            setRange('');
          }}
        />
      )}
    </div>
  );
}
