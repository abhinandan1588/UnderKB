'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { baseName, extFor, formatBytes } from '@/lib/format';
import { compressFileToTargetKb, type CompressionResult } from '@/lib/engines/imageEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_IMAGE, ChipSelect, ErrorRow, FileRow, FileSummaryCard, ProgressRow, TargetSizeInput } from './common';
import type { Tool } from '@/data/tools';

/**
 * 3-step flow: (1) upload only, (2) file card + target size settings,
 * (3) processing on CTA click + result card with Adjust/Re-convert.
 */
export function ImageCompressorUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [targetKB, setTargetKB] = useState<number>(tool.defaultConfig.targetKB ?? 100);
  const [mime, setMime] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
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

  // Cross-tool handoff: load the file into Step 2 (never auto-convert).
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
        const result: CompressionResult = await compressFileToTargetKb(file, targetKB, mime, (phase, r) => {
          setPhase(`${phase} — ${file.name} (${i + 1}/${files.length})`);
          setRatio((i + r) / files.length);
        });
        results.push({ name: `${baseName(file.name)}-${targetKB}kb.${extFor(result.outputMime)}`, blob: result.blob });
      }
      setOutputs(results);
      setRatio(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Compression failed. Try a different file.');
    } finally {
      setRunning(false);
    }
  }, [files, targetKB, mime]);

  const single = files.length === 1 ? files[0] : null;
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);

  return (
    <div className="space-y-4">
      {/* Step 1 — upload only */}
      {files.length === 0 && outputs.length === 0 && (
        <Dropzone
          accept={ACCEPT_IMAGE}
          multiple
          label="Drop images here or click to browse"
          hint="You'll set the target size after uploading — processed locally, never uploaded."
          onFiles={adopt}
        />
      )}

      {/* Step 2 — file summary + settings + CTA (stays visible with spinner while processing) */}
      {files.length > 0 && (
        <div className="space-y-4">
          {single ? (
            <FileSummaryCard file={single} onChange={() => adopt([])} />
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700">
                {files.length} files selected · {formatBytes(totalBytes)} total
              </p>
              {files.map((file, index) => (
                <FileRow key={`${file.name}-${index}`} name={file.name} size={file.size} onRemove={() => setFiles(files.filter((_, i) => i !== index))} />
              ))}
              <button type="button" className="btn-secondary" onClick={() => adopt([])}>
                Change Files
              </button>
            </div>
          )}

          <TargetSizeInput valueKB={targetKB} onChangeKB={setTargetKB} originalBytes={single?.size} />

          <div>
            <p className="field-label">Output format</p>
            <ChipSelect
              ariaLabel="Output format"
              options={[
                { value: 'image/jpeg', label: 'JPEG' },
                { value: 'image/webp', label: 'WebP' },
              ]}
              value={mime}
              onChange={setMime}
            />
          </div>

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
      {outputs.length > 0 && (
        <ResultPanel
          inputs={files.map((file) => ({ name: file.name, size: file.size }))}
          outputs={outputs}
          stats={[
            { label: 'Target', value: `${targetKB} KB` },
            { label: 'Landed', value: outputs.every((output) => output.blob.size <= targetKB * 1024) ? 'Under target ✓' : 'Best effort' },
          ]}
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
