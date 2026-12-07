'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Tool } from '@/data/tools';
import { takeHandoff, type Handoff } from '@/lib/workflow';
import { ImageCompressorUI } from './ImageCompressorUI';
import { ImageResizerUI } from './ImageResizerUI';
import { ImageConverterUI } from './ImageConverterUI';
import { PhotoPresetUI } from './PhotoPresetUI';
import { PdfCompressorUI } from './PdfCompressorUI';
import { MergePdfUI } from './MergePdfUI';
import { SplitPdfUI } from './SplitPdfUI';
import { ImageToPdfUI } from './ImageToPdfUI';
import { PdfToJpgUI } from './PdfToJpgUI';
import { LabelCropperUI } from './LabelCropperUI';

/**
 * Routes a tool entry to its interactive UI. Consumes any in-memory file handed
 * off by the previous tool ("Continue with…") and reserves workspace height to
 * keep CLS at zero while libraries lazy-load.
 */
export function ToolWorkspace({ tool }: { tool: Tool }) {
  const [handoff, setHandoff] = useState<Handoff | null>(null);
  const consumed = useRef(false);

  useEffect(() => {
    if (consumed.current) return;
    consumed.current = true;
    setHandoff(takeHandoff(tool.category));
  }, [tool.category]);

  const initialFile = useMemo(() => {
    if (!handoff) return null;
    try {
      return new File([handoff.blob], handoff.fileName || 'handoff', { type: handoff.blob.type });
    } catch {
      return null;
    }
  }, [handoff]);

  return (
    <section aria-label={`${tool.name} workspace`} className="card p-4 sm:p-6">
      <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
        <ShieldCheck className="h-4 w-4" aria-hidden />
        100% Browser-Based • Files Never Leave Your Device
      </p>

      {handoff && (
        <p className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-800">
          Continuing with <strong>{handoff.fileName}</strong> from the previous tool — it was passed in memory, no re-upload needed.
        </p>
      )}

      {/* Fixed reserved height prevents layout shift while engines lazy-load. */}
      <div className="min-h-[380px]">
        {tool.engineType === 'compress-image' && <ImageCompressorUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'resize-image' && <ImageResizerUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'convert-image' && <ImageConverterUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'photo-preset' && <PhotoPresetUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'compress-pdf' && <PdfCompressorUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'merge-pdf' && <MergePdfUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'split-pdf' && <SplitPdfUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'image-to-pdf' && <ImageToPdfUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'pdf-to-jpg' && <PdfToJpgUI tool={tool} initialFile={initialFile} />}
        {tool.engineType === 'label-cropper' && <LabelCropperUI tool={tool} initialFile={initialFile} />}
      </div>
    </section>
  );
}
