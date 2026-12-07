'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { baseName } from '@/lib/format';
import { compressPdf, type PdfCompressResult } from '@/lib/engines/pdfEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_PDF, ErrorRow, FileSummaryCard, ProgressRow, TargetSizeInput } from './common';
import type { Tool } from '@/data/tools';

/**
 * 3-step flow: (1) upload PDF, (2) file card + exact target size,
 * (3) compress on CTA click with spinner, then result card.
 */
export function PdfCompressorUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [targetKB, setTargetKB] = useState<number>(tool.defaultConfig.targetKB ?? 200);
  const [file, setFile] = useState<File | null>(null);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const [ratio, setRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfCompressResult | null>(null);

  const adopt = useCallback((incoming: File) => {
    setFile(incoming);
    setResult(null);
    setError(null);
    setRatio(0);
    setPhase('');
  }, []);

  const clear = useCallback(() => {
    setFile(null);
    setResult(null);
    setError(null);
    setRatio(0);
    setPhase('');
  }, []);

  // Cross-tool handoff: load into Step 2 (never auto-convert).
  useEffect(() => {
    if (initialFile) adopt(initialFile);
  }, [initialFile, adopt]);

  const run = useCallback(async () => {
    if (!file) return;
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const outcome = await compressPdf(file, targetKB, (phase, r) => {
        setPhase(phase);
        setRatio(r);
      });
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Compression failed. The PDF may be corrupted or password-protected.');
    } finally {
      setRunning(false);
    }
  }, [file, targetKB]);

  const stats = result
    ? [
        ...(result.pages > 0 ? [{ label: 'Pages', value: String(result.pages) }] : []),
        ...(result.rasterized && result.renderScale
          ? [{ label: 'Render scale', value: `${result.renderScale}× (${Math.round(result.renderScale * 72)} DPI)` }]
          : []),
        ...(result.jpegQuality !== null ? [{ label: 'JPEG quality', value: `${Math.round(result.jpegQuality * 100)}%` }] : []),
      ]
    : undefined;

  const note = result
    ? result.rasterized
      ? 'Pages were rasterized to guarantee the exact size — the printed look is preserved, but text is no longer selectable.'
      : 'Your PDF was already within the target, so the original file is returned untouched.'
    : undefined;

  return (
    <div className="space-y-4">
      {/* Step 1 — upload only */}
      {!file && !result && (
        <Dropzone
          accept={ACCEPT_PDF}
          label="Drop a PDF to compress"
          hint="You'll pick the exact target size after uploading — all processing stays on your device."
          onFiles={(files) => adopt(files[0])}
        />
      )}

      {/* Step 2 — file card + settings + CTA */}
      {file && !result && (
        <div className="space-y-4">
          <FileSummaryCard file={file} onChange={clear} />
          <TargetSizeInput valueKB={targetKB} onChangeKB={setTargetKB} originalBytes={file.size} />
          {error && !running && <ErrorRow message={error} />}
          {running && <ProgressRow phase={phase} ratio={ratio} />}
          <button type="button" className="btn-primary" onClick={() => void run()} disabled={running}>
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Compressing…
              </>
            ) : (
              'Convert & Compress Now'
            )}
          </button>
        </div>
      )}

      {/* Step 3 — result card */}
      {result && file && (
        <ResultPanel
          inputs={[{ name: file.name, size: file.size }]}
          outputs={[{ name: `${baseName(file.name)}-${targetKB >= 1024 ? '1mb' : `${targetKB}kb`}.pdf`, blob: result.blob }]}
          stats={stats}
          note={note}
          category="pdf"
          fromSlug={tool.slug}
          onAdjust={() => {
            setResult(null);
            setError(null);
            setRatio(0);
          }}
          onReset={clear}
        />
      )}
    </div>
  );
}
