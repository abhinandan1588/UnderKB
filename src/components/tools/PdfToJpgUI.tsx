'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { pdfToJpg, renderPageThumbnails, type PageThumb } from '@/lib/engines/pdfEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_PDF, ChipSelect, ErrorRow, ProgressRow } from './common';
import type { Tool } from '@/data/tools';

const DPI_OPTIONS = [
  { value: 72, label: '72 DPI (screen)' },
  { value: 150, label: '150 DPI (default)' },
  { value: 300, label: '300 DPI (print)' },
];

export function PdfToJpgUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [dpi, setDpi] = useState(150);
  const [file, setFile] = useState<File | null>(null);
  const [thumbs, setThumbs] = useState<PageThumb[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const [ratio, setRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<{ name: string; blob: Blob }[]>([]);
  const [started, setStarted] = useState(false);

  const adopt = useCallback(async (incoming: File) => {
    setFile(incoming);
    setThumbs([]);
    setSelected(new Set());
    setOutputs([]);
    setError(null);
    setLoading(true);
    try {
      const rendered = await renderPageThumbnails(incoming);
      setThumbs(rendered);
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

  async function convert() {
    if (!file) return;
    setStarted(true);
    setRunning(true);
    setError(null);
    setOutputs([]);
    setRatio(0);
    try {
      const selectedPages = selected.size > 0 ? [...selected].sort((a, b) => a - b) : undefined;
      const results = await pdfToJpg(file, { dpi, pages: selectedPages }, (phase, r) => {
        setPhase(phase);
        setRatio(r);
      });
      setOutputs(results.map(({ name, blob }) => ({ name, blob })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <ChipSelect ariaLabel="Output DPI" options={DPI_OPTIONS} value={dpi} onChange={setDpi} />
      </div>

      {!file && !started && (
        <Dropzone
          accept={ACCEPT_PDF}
          label="Drop a PDF to convert to JPG"
          hint="Pages render as thumbnails — tick what you need, pick a DPI, download individually or as one ZIP."
          onFiles={(files) => void adopt(files[0])}
        />
      )}

      {loading && <ProgressRow phase="Rendering thumbnails" ratio={0.5} />}

      {file && !loading && outputs.length === 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-secondary" onClick={() => setSelected(new Set(thumbs.map((thumb) => thumb.pageNum)))}>
              Select All
            </button>
            <button type="button" className="btn-secondary" onClick={() => setSelected(new Set())}>
              Clear
            </button>
            <span className="text-sm text-slate-500">{selected.size} of {thumbs.length} pages selected</span>
            <button type="button" className="btn-secondary ml-auto" onClick={() => { setFile(null); setThumbs([]); setStarted(false); }}>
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
                  className={`relative overflow-hidden rounded-lg border-2 bg-white p-1 transition ${
                    isSelected ? 'border-indigo-600' : 'border-transparent hover:border-slate-300'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb.dataUrl} alt={`Page ${thumb.pageNum} thumbnail`} className="w-full" />
                  <span
                    className={`absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      isSelected ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-white/90 text-slate-500'
                    }`}
                  >
                    {thumb.pageNum}
                  </span>
                </button>
              );
            })}
          </div>

          <button type="button" className="btn-primary" onClick={() => void convert()} disabled={running || selected.size === 0}>
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Converting…
              </>
            ) : (
              <>
                Convert {selected.size} page{selected.size === 1 ? '' : 's'} at {dpi} DPI
              </>
            )}
          </button>
        </div>
      )}

      {running && <ProgressRow phase={phase} ratio={ratio} />}
      {error && <ErrorRow message={error} />}

      {outputs.length > 0 && file && (
        <ResultPanel
          inputs={[{ name: file.name, size: file.size }]}
          outputs={outputs}
          stats={[
            { label: 'Pages', value: String(outputs.length) },
            { label: 'DPI', value: String(dpi) },
          ]}
          category="image"
          fromSlug={tool.slug}
          onReset={() => {
            setFile(null);
            setOutputs([]);
            setThumbs([]);
            setStarted(false);
            setSelected(new Set());
          }}
        />
      )}
    </div>
  );
}
