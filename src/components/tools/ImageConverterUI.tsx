'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { baseName, extFor, formatBytes } from '@/lib/format';
import { convertImage, type ConvertFormat, type CompressionResult } from '@/lib/engines/imageEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_IMAGE, ChipSelect, ErrorRow, FileRow, FileSummaryCard, ProgressRow } from './common';
import type { Tool } from '@/data/tools';

/** 3-step flow: upload → choose format/quality → convert on CTA click. */
export function ImageConverterUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [format, setFormat] = useState<ConvertFormat>((tool.defaultConfig.format ?? 'jpeg') as ConvertFormat);
  const [quality, setQuality] = useState(90);
  const [files, setFiles] = useState<File[]>([]);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const [ratio, setRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<{ name: string; blob: Blob }[]>([]);

  const adopt = useCallback((incoming: File[]) => {
    setFiles(incoming);
    setOutputs([]);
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
    setOutputs([]);
    const results: { name: string; blob: Blob }[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const result: CompressionResult = await convertImage(file, format, quality / 100, (phase, r) => {
          setPhase(`${phase} — ${file.name} (${i + 1}/${files.length})`);
          setRatio((i + r) / files.length);
        });
        results.push({ name: `${baseName(file.name)}.${extFor(result.outputMime)}`, blob: result.blob });
      }
      setOutputs(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setRunning(false);
    }
  }, [files, format, quality]);

  const single = files.length === 1 ? files[0] : null;

  return (
    <div className="space-y-4">
      {/* Step 1 — upload only */}
      {files.length === 0 && outputs.length === 0 && (
        <Dropzone
          accept={ACCEPT_IMAGE}
          multiple
          label="Drop images to convert"
          hint="You'll pick the output format after uploading — batch supported, everything stays local."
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
              <p className="text-sm font-semibold text-slate-700">
                {files.length} files selected · {formatBytes(files.reduce((sum, file) => sum + file.size, 0))} total
              </p>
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
              <p className="field-label">Convert to</p>
              <ChipSelect
                ariaLabel="Target format"
                options={[
                  { value: 'jpeg', label: 'JPG' },
                  { value: 'png', label: 'PNG' },
                  { value: 'webp', label: 'WebP' },
                ]}
                value={format}
                onChange={setFormat}
              />
            </div>
            {format !== 'png' && (
              <div>
                <label className="field-label" htmlFor="converter-quality">
                  Quality — {quality}%
                </label>
                <input
                  id="converter-quality"
                  type="range"
                  min={30}
                  max={100}
                  value={quality}
                  onChange={(event) => setQuality(Number(event.target.value))}
                  className="mt-2 w-full accent-indigo-600"
                />
              </div>
            )}
          </div>

          {error && !running && <ErrorRow message={error} />}
          {running && <ProgressRow phase={phase} ratio={ratio} />}

          <button type="button" className="btn-primary" onClick={() => void run()} disabled={running}>
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Converting…
              </>
            ) : (
              `Convert ${files.length > 1 ? `${files.length} images` : 'image'} to ${format.toUpperCase()}`
            )}
          </button>
        </div>
      )}

      {/* Step 3 — result card */}
      {outputs.length > 0 && (
        <ResultPanel
          inputs={files.map((file) => ({ name: file.name, size: file.size }))}
          outputs={outputs}
          category="image"
          fromSlug={tool.slug}
          onAdjust={() => {
            setOutputs([]);
            setError(null);
            setRatio(0);
          }}
          onReset={() => adopt([])}
        />
      )}
    </div>
  );
}
