'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, FileText, Info, Loader2 } from 'lucide-react';
import { formatBytes } from '@/lib/format';

export const ACCEPT_IMAGE = 'image/jpeg,image/png,image/webp,image/bmp,image/gif';
export const ACCEPT_PDF = 'application/pdf';

export function ProgressRow({ phase, ratio }: { phase: string; ratio: number }) {
  const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3" aria-live="polite">
      <p className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-800">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        {phase} — {pct}%
      </p>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
        <div className="h-full rounded-full bg-indigo-600 transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function ErrorRow({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

export function FileRow({ name, size, onRemove, extra }: { name: string; size: number; onRemove?: () => void; extra?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
      <span className="truncate text-slate-700">{name}</span>
      <span className="flex shrink-0 items-center gap-3">
        {extra && <span className="text-xs text-slate-500">{extra}</span>}
        <span className="text-slate-500">{size > 0 ? `${(size / 1024).toFixed(0)} KB` : ''}</span>
        {onRemove && (
          <button type="button" onClick={onRemove} className="font-medium text-red-500 hover:text-red-600" aria-label={`Remove ${name}`}>
            Remove
          </button>
        )}
      </span>
    </div>
  );
}

/** Chip-style single-select used for KB targets, formats and modes. */
export function ChipSelect<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
            value === option.value
              ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
              : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 2 building blocks: file summary card + target size input       */
/* ------------------------------------------------------------------ */

/**
 * Step 2 file card: thumbnail (images) or PDF icon, file name and the
 * highlighted original size, plus a Change File action.
 */
export function FileSummaryCard({
  file,
  pageCount,
  onChange,
}: {
  file: File;
  pageCount?: number;
  onChange: () => void;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={previewUrl} alt={`${file.name} preview`} className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover" />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <FileText className="h-7 w-7" aria-hidden />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
        <p className="mt-0.5 text-sm text-slate-600">
          Original:{' '}
          <strong className="font-bold text-indigo-700">{formatBytes(file.size)}</strong>
          {pageCount ? <span className="ml-2 text-xs text-slate-500">· {pageCount} pages</span> : null}
        </p>
      </div>
      <button type="button" className="btn-secondary shrink-0" onClick={onChange}>
        Change File
      </button>
    </div>
  );
}

const SIZE_CHIPS = [20, 50, 100, 200, 500, 1024];

/**
 * Step 2 target-size control: number input with KB/MB toggle, quick-select
 * chips and a validation hint when the uploaded file is already under target.
 */
export function TargetSizeInput({
  valueKB,
  onChangeKB,
  originalBytes,
  label = 'Target output size',
}: {
  valueKB: number;
  onChangeKB: (kb: number) => void;
  originalBytes?: number;
  label?: string;
}) {
  const [unit, setUnit] = useState<'KB' | 'MB'>('KB');
  const isMB = unit === 'MB';
  const displayValue = isMB ? (valueKB / 1024).toFixed(2).replace(/\.?0+$/, '') : String(valueKB);

  const alreadyUnder = originalBytes !== undefined && originalBytes > 0 && originalBytes <= valueKB * 1024;

  return (
    <div>
      <p className="field-label">{label}</p>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex overflow-hidden rounded-lg border border-slate-300 shadow-sm">
          <input
            type="number"
            min={isMB ? 0.01 : 1}
            inputMode="decimal"
            aria-label={`Target output size in ${unit}`}
            className="w-28 border-0 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            value={displayValue}
            onChange={(event) => {
              const raw = Number(event.target.value);
              if (!Number.isFinite(raw) || raw <= 0) return;
              onChangeKB(isMB ? Math.max(1, Math.round(raw * 1024)) : Math.max(1, Math.round(raw)));
            }}
          />
          <div className="flex border-l border-slate-300 bg-slate-50" role="radiogroup" aria-label="Size unit">
            {(['KB', 'MB'] as const).map((u) => (
              <button
                key={u}
                type="button"
                role="radio"
                aria-checked={unit === u}
                onClick={() => setUnit(u)}
                className={`px-3 text-xs font-bold transition ${unit === u ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-indigo-600'}`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_CHIPS.map((kb) => (
            <button
              key={kb}
              type="button"
              onClick={() => onChangeKB(kb)}
              aria-pressed={valueKB === kb}
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                valueKB === kb
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
              }`}
            >
              {kb >= 1024 ? '1 MB' : `${kb} KB`}
            </button>
          ))}
        </div>
      </div>
      {alreadyUnder && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          Your file is already {formatBytes(originalBytes)}, which is under your {kbLabel(valueKB)} target. You can still
          convert it (for example to re-encode or change format), or pick a smaller target below.
        </p>
      )}
    </div>
  );
}

function kbLabel(kb: number): string {
  return kb >= 1024 ? '1 MB' : `${kb} KB`;
}
