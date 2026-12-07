'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { EXAM_PRESETS, type PhotoPresetSpec, type Tool } from '@/data/tools';
import { applyPhotoPreset, applySignaturePreset, type CompressionResult } from '@/lib/engines/imageEngine';
import { Dropzone } from './Dropzone';
import { CropperModal } from './CropperModal';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_IMAGE, ChipSelect, ErrorRow, FileSummaryCard, ProgressRow } from './common';

type Kind = 'photo' | 'signature';

function specPx(spec: PhotoPresetSpec): { w: number; h: number } {
  if (spec.widthPx && spec.heightPx) return { w: spec.widthPx, h: spec.heightPx };
  if (spec.widthMM && spec.heightMM) {
    return {
      w: Math.round((spec.widthMM / 25.4) * spec.dpi),
      h: Math.round((spec.heightMM / 25.4) * spec.dpi),
    };
  }
  return { w: 0, h: 0 };
}

/**
 * 3-step flow for exam/ID photos: upload → file card + mode/spec chips →
 * "Crop & Process Now" (photo opens the locked-aspect crop editor; signature
 * auto-trims). Nothing processes until the user clicks the CTA.
 */
export function PhotoPresetUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const preset = EXAM_PRESETS[tool.defaultConfig.preset ?? 'ssc'] ?? EXAM_PRESETS.ssc;
  const kinds: Kind[] = ['photo', ...(preset.signature ? (['signature'] as Kind[]) : [])];
  const [kind, setKind] = useState<Kind>('photo');
  const [file, setFile] = useState<File | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompressionResult | null>(null);

  const spec = kind === 'photo' ? preset.photo : preset.signature;
  const px = spec ? specPx(spec) : null;
  const windowLabel = spec ? `${spec.kbMin}–${spec.kbMax} KB` : '';

  const process = useCallback(
    async (source: Blob) => {
      if (!spec) return;
      setRunning(true);
      setError(null);
      setResult(null);
      try {
        const outcome =
          kind === 'photo'
            ? await applyPhotoPreset(source, spec, (phase) => setPhase(phase))
            : await applySignaturePreset(source, spec, (phase) => setPhase(phase));
        setResult(outcome);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Processing failed.');
      } finally {
        setRunning(false);
        setCropSrc(null);
      }
    },
    [kind, spec]
  );

  const adopt = useCallback((incoming: File) => {
    setFile(incoming);
    setResult(null);
    setError(null);
    setCropSrc(null);
  }, []);

  const clear = useCallback(() => {
    setFile(null);
    setResult(null);
    setError(null);
    setCropSrc(null);
  }, []);

  // Cross-tool handoff: load into Step 2 (never auto-convert).
  useEffect(() => {
    if (initialFile) adopt(initialFile);
  }, [initialFile, adopt]);

  const activeSpec = kind === 'photo' ? preset.photo : preset.signature;
  const outputName = file
    ? `${(file.name.replace(/\.[^.]+$/, '') || 'image').slice(0, 40)}-${(activeSpec ?? preset.photo).label.toLowerCase().replace(/\s+/g, '-')}.jpg`
    : 'result.jpg';

  return (
    <div className="space-y-4">
      {/* Step 1 — upload only */}
      {!file && !running && !result && (
        <Dropzone
          accept={ACCEPT_IMAGE}
          label={`Drop your ${preset.label.includes('Signature') ? 'photo or signature scan' : 'photo'}`}
          hint="You'll confirm the preset and crop after uploading — nothing is processed until you click the button."
          onFiles={(files) => adopt(files[0])}
        />
      )}

      {/* Step 2 — file card + mode/spec chips + CTA */}
      {file && !result && (
        <div className="space-y-4">
          <FileSummaryCard file={file} onChange={clear} />

          <div className="flex flex-wrap items-center gap-3">
            {kinds.length > 1 && (
              <ChipSelect
                ariaLabel="Photo or signature mode"
                options={kinds.map((k) => ({
                  value: k,
                  label: k === 'photo' ? 'Photo' : 'Signature',
                }))}
                value={kind}
                onChange={(k) => {
                  setKind(k);
                  setResult(null);
                  setError(null);
                }}
              />
            )}
            {px && (
              <span className="chip">
                {px.w} × {px.h} px · {windowLabel}
              </span>
            )}
          </div>

          {preset.note && <p className="text-xs leading-relaxed text-slate-500">{preset.note}</p>}

          {error && !running && <ErrorRow message={error} />}
          {running && <ProgressRow phase={phase || 'Processing'} ratio={0.7} />}

          <button
            type="button"
            className="btn-primary"
            disabled={running}
            onClick={() => {
              if (!file) return;
              if (kind === 'photo') setCropSrc(URL.createObjectURL(file));
              else void process(file);
            }}
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Processing…
              </>
            ) : kind === 'photo' ? (
              'Crop & Process Now'
            ) : (
              'Process Signature Now'
            )}
          </button>
        </div>
      )}

      {/* Crop editor (opened from the Step 2 CTA) */}
      {cropSrc && px && (
        <CropperModal
          src={cropSrc}
          aspect={px.w / px.h}
          title={`Crop to ${px.w} × ${px.h} px`}
          onCancel={() => setCropSrc(null)}
          onConfirm={(blob) => void process(blob)}
        />
      )}

      {/* Step 3 — result card */}
      {result && file && (
        <ResultPanel
          inputs={[{ name: file.name, size: file.size }]}
          outputs={[{ name: outputName, blob: result.blob }]}
          stats={[
            { label: 'Preset', value: preset.label },
            px ? { label: 'Output', value: `${result.width} × ${result.height} px` } : null,
            { label: 'Size window', value: windowLabel },
          ].filter(Boolean) as { label: string; value: string }[]}
          note={`Final size ${(result.blob.size / 1024).toFixed(1)} KB — inside the ${windowLabel} window.`}
          category="image"
          fromSlug={tool.slug}
          onAdjust={() => {
            setResult(null);
            setError(null);
          }}
          onReset={clear}
        />
      )}
    </div>
  );
}
