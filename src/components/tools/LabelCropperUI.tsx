'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { LABEL_PRESETS, type Tool } from '@/data/tools';
import { cropLabelPdf } from '@/lib/engines/pdfEngine';
import { baseName } from '@/lib/format';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_PDF, ErrorRow, FileSummaryCard, ProgressRow } from './common';

const PRESET_IDS = ['flipkart', 'meesho'] as const;

/** 3-step flow: upload label PDF → marketplace preset → crop on CTA click. */
export function LabelCropperUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [presetId, setPresetId] = useState<'flipkart' | 'meesho'>(
    (PRESET_IDS as readonly string[]).includes(tool.defaultConfig.preset ?? '')
      ? (tool.defaultConfig.preset as 'flipkart' | 'meesho')
      : 'flipkart'
  );
  const [file, setFile] = useState<File | null>(null);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const [ratio, setRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; labels: number } | null>(null);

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
      const outcome = await cropLabelPdf(file, presetId, (phase, r) => {
        setPhase(phase);
        setRatio(r);
      });
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cropping failed — the PDF may be empty or corrupted.');
    } finally {
      setRunning(false);
    }
  }, [file, presetId]);

  const preset = LABEL_PRESETS[presetId];

  return (
    <div className="space-y-4">
      {/* Step 1 — upload only */}
      {!file && !result && (
        <Dropzone
          accept={ACCEPT_PDF}
          label="Drop a shipping label PDF"
          hint="You'll pick the marketplace preset after uploading — content bounds are detected automatically."
          onFiles={(files) => adopt(files[0])}
        />
      )}

      {/* Step 2 — file card + preset + CTA */}
      {file && !result && (
        <div className="space-y-4">
          <FileSummaryCard file={file} onChange={clear} />
          <div>
            <p className="field-label">Marketplace preset</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPresetId(id)}
                  aria-pressed={presetId === id}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                    presetId === id
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  {LABEL_PRESETS[id].label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">{preset.description}</p>
          </div>
          {error && !running && <ErrorRow message={error} />}
          {running && <ProgressRow phase={phase} ratio={ratio} />}
          <button type="button" className="btn-primary" onClick={() => void run()} disabled={running}>
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Cropping…
              </>
            ) : (
              'Crop to Thermal Size'
            )}
          </button>
        </div>
      )}

      {/* Step 3 — result card */}
      {result && file && (
        <ResultPanel
          inputs={[{ name: file.name, size: file.size }]}
          outputs={[{ name: `${baseName(file.name)}-thermal.pdf`, blob: result.blob }]}
          stats={[
            { label: 'Labels', value: String(result.labels) },
            { label: 'Page size', value: '100 × 150 mm (4 × 6")' },
            { label: 'Print tip', value: '100% scale, no fit-to-page' },
          ]}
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
