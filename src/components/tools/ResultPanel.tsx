'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Download, FileArchive, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { downloadBlob, formatBytes, isImageBlob, percentSaved } from '@/lib/format';
import { continueOptions, stashHandoff, type FileCategory } from '@/lib/workflow';
import { zipBlobs } from '@/lib/engines/pdfEngine';

export interface OutputFile {
  name: string;
  blob: Blob;
}

export interface ResultPanelProps {
  inputs: { name: string; size: number }[];
  outputs: OutputFile[];
  stats?: { label: string; value: string }[];
  note?: string;
  category: FileCategory;
  fromSlug: string;
  onReset: () => void;
  /** When provided, shows "Adjust Size & Re-convert" (returns to Step 2 with the same file in memory). */
  onAdjust?: () => void;
}

function OutputPreview({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!isImageBlob(blob)) return;
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);
  if (!url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="Output preview" className="max-h-44 w-auto rounded-lg border border-slate-200 bg-white" />;
}

export function ResultPanel({ inputs, outputs, stats, note, category, fromSlug, onReset, onAdjust }: ResultPanelProps) {
  const router = useRouter();
  const [zipping, setZipping] = useState(false);

  const bytesBefore = inputs.reduce((sum, input) => sum + input.size, 0);
  const bytesAfter = outputs.reduce((sum, output) => sum + output.blob.size, 0);
  const saved = percentSaved(bytesBefore, bytesAfter);
  const next = continueOptions(category, fromSlug);

  async function downloadZip() {
    setZipping(true);
    try {
      const zip = await zipBlobs(outputs.map((output) => ({ name: output.name, blob: output.blob })));
      downloadBlob(zip, `${fromSlug}-results.zip`);
    } finally {
      setZipping(false);
    }
  }

  function continueWith(slug: string) {
    const first = outputs[0];
    if (!first) return;
    stashHandoff({ blob: first.blob, fileName: first.name, fromToolSlug: fromSlug, category });
    router.push(`/${slug}/`);
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4" aria-live="polite">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-800">
        <CheckCircle2 className="h-5 w-5" aria-hidden />
        Done — {outputs.length} file{outputs.length > 1 ? 's' : ''} ready.
      </p>

      {(bytesBefore > 0 || stats) && (
        <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-slate-700">
          {bytesBefore > 0 && bytesAfter > 0 && bytesAfter !== bytesBefore && (
            <>
              <span>
                <span className="text-slate-500">Before:</span> <strong>{formatBytes(bytesBefore)}</strong>
              </span>
              <span aria-hidden>→</span>
              <span>
                <span className="text-slate-500">After:</span> <strong>{formatBytes(bytesAfter)}</strong>
              </span>
              {saved !== null && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">−{saved}% saved</span>
              )}
            </>
          )}
          {stats?.map((stat) => (
            <span key={stat.label}>
              <span className="text-slate-500">{stat.label}:</span> <strong>{stat.value}</strong>
            </span>
          ))}
        </div>
      )}

      {outputs.length === 1 ? (
        <div className="flex flex-wrap items-center gap-4">
          <OutputPreview blob={outputs[0].blob} />
          <button
            type="button"
            className="btn-primary"
            onClick={() => downloadBlob(outputs[0].blob, outputs[0].name)}
          >
            <Download className="h-4 w-4" aria-hidden />
            Download {outputs[0].name.length > 28 ? outputs[0].name.slice(0, 28) + '…' : outputs[0].name}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {outputs.map((output) => (
            <div key={output.name} className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-sm">
              <span className="truncate text-slate-700">{output.name}</span>
              <span className="flex shrink-0 items-center gap-3">
                <span className="text-slate-500">{formatBytes(output.blob.size)}</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
                  onClick={() => downloadBlob(output.blob, output.name)}
                >
                  <Download className="h-4 w-4" aria-hidden />
                  Download
                </button>
              </span>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={downloadZip} disabled={zipping}>
            <FileArchive className="h-4 w-4" aria-hidden />
            {zipping ? 'Zipping…' : 'Download all as ZIP'}
          </button>
        </div>
      )}

      {note && <p className="mt-3 text-xs leading-relaxed text-slate-600">{note}</p>}

      <div className="mt-4 border-t border-emerald-200/70 pt-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Continue with…</p>
        <div className="flex flex-wrap gap-2">
          {next.map((option) => (
            <button
              key={option.slug}
              type="button"
              className="btn-secondary"
              onClick={() => continueWith(option.slug)}
              title={option.description}
            >
              {option.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          ))}
          {onAdjust && (
            <button type="button" className="btn-secondary" onClick={onAdjust}>
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
              Adjust Size &amp; Re-convert
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Start Over
          </button>
        </div>
      </div>
    </div>
  );
}
