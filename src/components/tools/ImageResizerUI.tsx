'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { baseName, extFor } from '@/lib/format';
import { loadImageBitmap, resizeImage, unitToPx, type CompressionResult } from '@/lib/engines/imageEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_IMAGE, ChipSelect, ErrorRow, FileSummaryCard, ProgressRow } from './common';
import type { Tool } from '@/data/tools';

type Unit = 'px' | 'cm' | 'mm' | 'inch';

export function ImageResizerUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [unit, setUnit] = useState<Unit>('px');
  const [dpi, setDpi] = useState(300);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [lock, setLock] = useState(true);
  const [mime, setMime] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [file, setFile] = useState<File | null>(null);
  const [original, setOriginal] = useState<{ w: number; h: number; size: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompressionResult | null>(null);

  const aspect = original ? original.w / original.h : 1;

  function onWidthChange(value: string) {
    setWidth(value);
    if (!lock || !original) return;
    const w = Number(value);
    if (w > 0) setHeight(String(Math.round((original.h / original.w) * w * 1000) / 1000));
  }

  function onHeightChange(value: string) {
    setHeight(value);
    if (!lock || !original) return;
    const h = Number(value);
    if (h > 0) setWidth(String(Math.round((original.w / original.h) * h * 1000) / 1000));
  }

  const adopt = useCallback(async (incoming: File) => {
    setFile(incoming);
    setError(null);
    setResult(null);
    try {
      const bitmap = await loadImageBitmap(incoming);
      setOriginal({ w: bitmap.width, h: bitmap.height, size: incoming.size });
      bitmap.close();
    } catch {
      setError('This file could not be decoded in your browser.');
    }
  }, []);

  useEffect(() => {
    if (initialFile) void adopt(initialFile);
  }, [initialFile, adopt]);

  async function process() {
    if (!file) return;
    const wVal = Number(width);
    const hVal = Number(height);
    if (!wVal && !hVal) {
      setError('Enter width and/or height.');
      return;
    }
    setRunning(true);
    setError(null);
    try {
      const widthPx = wVal ? unitToPx(wVal, unit, dpi) : null;
      const heightPx = hVal ? unitToPx(hVal, unit, dpi) : null;
      const result = await resizeImage(file, { widthPx, heightPx, keepAspect: lock, mime, quality: 0.92 });
      setResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resize failed.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-4">
      {!file ? (
        <Dropzone
          accept={ACCEPT_IMAGE}
          label="Drop an image to resize"
          hint="Original dimensions are detected instantly and stay on your device."
          onFiles={(files) => void adopt(files[0])}
        />
      ) : (
        <div className="space-y-4">
          <FileSummaryCard
            file={file}
            onChange={() => {
              setFile(null);
              setOriginal(null);
              setResult(null);
            }}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="field-label" htmlFor="resizer-unit">Unit</label>
              <select id="resizer-unit" className="field-input" value={unit} onChange={(event) => setUnit(event.target.value as Unit)}>
                <option value="px">Pixels (px)</option>
                <option value="cm">Centimeters (cm)</option>
                <option value="mm">Millimeters (mm)</option>
                <option value="inch">Inches</option>
              </select>
            </div>
            {unit !== 'px' && (
              <div>
                <label className="field-label" htmlFor="resizer-dpi">DPI</label>
                <input id="resizer-dpi" type="number" min={36} max={1200} className="field-input" value={dpi} onChange={(event) => setDpi(Number(event.target.value) || 300)} />
              </div>
            )}
            <div>
              <p className="field-label">Output format</p>
              <ChipSelect
                ariaLabel="Output format"
                options={[
                  { value: 'image/jpeg', label: 'JPEG' },
                  { value: 'image/png', label: 'PNG' },
                  { value: 'image/webp', label: 'WebP' },
                ]}
                value={mime}
                onChange={setMime}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label" htmlFor="resizer-width">Width ({unit})</label>
              <input id="resizer-width" type="number" min={1} inputMode="decimal" className="field-input" value={width} onChange={(event) => onWidthChange(event.target.value)} placeholder={original ? String(original.w) : ''} />
            </div>
            <div>
              <label className="field-label" htmlFor="resizer-height">Height ({unit})</label>
              <input id="resizer-height" type="number" min={1} inputMode="decimal" className="field-input" value={height} onChange={(event) => onHeightChange(event.target.value)} placeholder={original ? String(original.h) : ''} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={lock} onChange={(event) => setLock(event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
            Lock aspect ratio {original ? `(currently ${(aspect).toFixed(3)})` : ''}
          </label>
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={() => void process()} disabled={running}>
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Resizing…
                </>
              ) : (
                'Resize Now'
              )}
            </button>
            <button type="button" className="btn-secondary" onClick={() => { setFile(null); setResult(null); setOriginal(null); }}>
              Choose Another
            </button>
          </div>
        </div>
      )}

      {running && <ProgressRow phase="Resizing" ratio={0.6} />}
      {error && <ErrorRow message={error} />}

      {result && file && (
        <ResultPanel
          inputs={[{ name: file.name, size: file.size }]}
          outputs={[{ name: `${baseName(file.name)}-${result.width}x${result.height}.${extFor(result.outputMime)}`, blob: result.blob }]}
          stats={[
            { label: 'Output', value: `${result.width} × ${result.height} px` },
            { label: 'DPI basis', value: String(dpi) },
          ]}
          category="image"
          fromSlug={tool.slug}
          onAdjust={() => setResult(null)}
          onReset={() => {
            setFile(null);
            setResult(null);
            setOriginal(null);
            setWidth('');
            setHeight('');
          }}
        />
      )}
    </div>
  );
}
