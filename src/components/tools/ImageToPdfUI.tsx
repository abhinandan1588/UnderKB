'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { imagesToPdf } from '@/lib/engines/pdfEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_IMAGE, ChipSelect, ErrorRow, FileRow, FileSummaryCard, ProgressRow, TargetSizeInput } from './common';
import type { Tool } from '@/data/tools';

/** 3-step flow: upload images → page size + optional KB limit → create PDF on CTA click. */
export function ImageToPdfUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [pageSize, setPageSize] = useState<'a4' | 'fit'>(tool.defaultConfig.pageSize ?? 'a4');
  const [limitOn, setLimitOn] = useState(Boolean(tool.defaultConfig.targetKB));
  const [limitKB, setLimitKB] = useState<number>(tool.defaultConfig.targetKB ?? 100);
  const [files, setFiles] = useState<File[]>([]);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const [ratio, setRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; images: number; compressed: boolean; hitTarget: boolean } | null>(null);

  const adopt = useCallback((incoming: File[]) => {
    setFiles(incoming);
    setResult(null);
    setError(null);
    setRatio(0);
    setPhase('');
  }, []);

  // Cross-tool handoff: load into Step 2 (never auto-convert).
  useEffect(() => {
    if (initialFile) adopt([initialFile]);
  }, [initialFile, adopt]);

  const run = useCallback(async () => {
    if (files.length === 0) return;
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const outcome = await imagesToPdf(
        files,
        { pageSize, targetKB: limitOn ? limitKB : undefined, marginMM: pageSize === 'a4' ? 12 : 0 },
        (phase, r) => {
          setPhase(phase);
          setRatio(r);
        }
      );
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setRunning(false);
    }
  }, [files, pageSize, limitOn, limitKB]);

  const single = files.length === 1 ? files[0] : null;

  return (
    <div className="space-y-4">
      {/* Step 1 — upload only */}
      {files.length === 0 && !result && (
        <Dropzone
          accept={ACCEPT_IMAGE}
          multiple
          label="Drop images (one page per image, in order)"
          hint="You'll choose page size and any size limit after uploading."
          onFiles={adopt}
        />
      )}

      {/* Step 2 — file summary + settings + CTA */}
      {files.length > 0 && (
        <div className="space-y-4">
          {single ? (
            <FileSummaryCard file={single} onChange={() => adopt([])} />
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700">{files.length} images · order = page order</p>
              {files.map((file, index) => (
                <FileRow key={`${file.name}-${index}`} name={file.name} size={file.size} onRemove={() => setFiles(files.filter((_, i) => i !== index))} />
              ))}
              <button type="button" className="btn-secondary" onClick={() => adopt([])}>
                Change Files
              </button>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="field-label">Page size</p>
              <ChipSelect
                ariaLabel="Page size"
                options={[
                  { value: 'a4', label: 'A4 + margins' },
                  { value: 'fit', label: 'Fit to image' },
                ]}
                value={pageSize}
                onChange={setPageSize}
              />
            </div>
            <div>
              <label className="flex items-center gap-2 py-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={limitOn}
                  onChange={(event) => setLimitOn(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                Keep PDF under a target size
              </label>
              {limitOn && (
                <TargetSizeInput
                  valueKB={limitKB}
                  onChangeKB={setLimitKB}
                  originalBytes={files.reduce((sum, file) => sum + file.size, 0)}
                  label="Target PDF size"
                />
              )}
            </div>
          </div>

          {error && !running && <ErrorRow message={error} />}
          {running && <ProgressRow phase={phase} ratio={ratio} />}

          <button type="button" className="btn-primary" onClick={() => void run()} disabled={running}>
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Creating PDF…
              </>
            ) : (
              `Create PDF from ${files.length} image${files.length > 1 ? 's' : ''}`
            )}
          </button>
        </div>
      )}

      {/* Step 3 — result card */}
      {result && (
        <ResultPanel
          inputs={files.map((file) => ({ name: file.name, size: file.size }))}
          outputs={[{ name: 'images-to-pdf.pdf', blob: result.blob }]}
          stats={[
            { label: 'Images', value: String(result.images) },
            ...(result.compressed ? [{ label: 'Compressed', value: result.hitTarget ? `Under ${limitKB} KB ✓` : 'Best effort' }] : []),
          ]}
          note={result.compressed ? 'Pages were rasterized to hit the KB limit exactly.' : 'High-quality JPEG pages, assembled locally.'}
          category="pdf"
          fromSlug={tool.slug}
          onAdjust={() => {
            setResult(null);
            setError(null);
            setRatio(0);
          }}
          onReset={() => adopt([])}
        />
      )}
    </div>
  );
}
