'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Loader2 } from 'lucide-react';
import { mergePdfs } from '@/lib/engines/pdfEngine';
import { Dropzone } from './Dropzone';
import { ResultPanel } from './ResultPanel';
import { ACCEPT_PDF, ErrorRow, ProgressRow } from './common';
import type { Tool } from '@/data/tools';

interface Item {
  id: number;
  file: File;
}

let nextId = 1;

export function MergePdfUI({ tool, initialFile }: { tool: Tool; initialFile?: File | null }) {
  const [items, setItems] = useState<Item[]>([]);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const [ratio, setRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; pageCounts: number[] } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const addFiles = useCallback((incoming: File[]) => {
    setError(null);
    setItems((current) => [...current, ...incoming.map((file) => ({ id: nextId++, file }))]);
  }, []);

  useEffect(() => {
    if (initialFile) addFiles([initialFile]);
  }, [initialFile, addFiles]);

  function move(from: number, to: number) {
    setItems((current) => {
      if (to < 0 || to >= current.length) return current;
      const copy = [...current];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  }

  async function merge() {
    if (items.length < 2) {
      setError('Add at least two PDFs to merge.');
      return;
    }
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const outcome = await mergePdfs(
        items.map((item) => item.file),
        (phase, r) => {
          setPhase(phase);
          setRatio(r);
        }
      );
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Merge failed — one of the files may be corrupt or encrypted.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-4">
      {!result && (
        <Dropzone
          accept={ACCEPT_PDF}
          multiple
          label="Drop PDFs to merge (2 or more)"
          hint="Drag the cards below to set the final page order."
          disabled={running}
          onFiles={addFiles}
        />
      )}

      {initialFile && items.length === 0 && !result && <p className="text-sm text-slate-500">Your previous file was added automatically.</p>}

      {items.length > 0 && !result && (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={item.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (dragIndex !== null && dragIndex !== index) move(dragIndex, index);
                setDragIndex(null);
              }}
              className={`flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm ${
                dragIndex === index ? 'border-indigo-400' : 'border-slate-200'
              }`}
            >
              <GripVertical className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
              <span className="w-5 shrink-0 text-xs font-bold text-slate-400">{index + 1}</span>
              <span className="flex-1 truncate text-slate-700">{item.file.name}</span>
              <span className="shrink-0 text-xs text-slate-500">{(item.file.size / 1024).toFixed(0)} KB</span>
              <span className="flex shrink-0 gap-1">
                <button type="button" onClick={() => move(index, index - 1)} disabled={index === 0} className="rounded p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30" aria-label={`Move ${item.file.name} up`}>
                  <ArrowUp className="h-4 w-4" aria-hidden />
                </button>
                <button type="button" onClick={() => move(index, index + 1)} disabled={index === items.length - 1} className="rounded p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30" aria-label={`Move ${item.file.name} down`}>
                  <ArrowDown className="h-4 w-4" aria-hidden />
                </button>
                <button type="button" onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} className="rounded px-1 text-xs font-medium text-red-500 hover:text-red-600" aria-label={`Remove ${item.file.name}`}>
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 && !result && (
        <button type="button" className="btn-primary" onClick={() => void merge()} disabled={running || items.length < 2}>
          {running ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Merging…
            </>
          ) : (
            `Merge ${items.length} PDFs`
          )}
        </button>
      )}

      {running && <ProgressRow phase={phase} ratio={ratio} />}
      {error && <ErrorRow message={error} />}

      {result && (
        <ResultPanel
          inputs={items.map((item) => ({ name: item.file.name, size: item.file.size }))}
          outputs={[{ name: 'merged.pdf', blob: result.blob }]}
          stats={[
            { label: 'Files merged', value: String(items.length) },
            { label: 'Total pages', value: String(result.pageCounts.reduce((sum, count) => sum + count, 0)) },
          ]}
          note={`Page order: ${items.map((item) => item.file.name).join(' → ')}`}
          category="pdf"
          fromSlug={tool.slug}
          onReset={() => {
            setItems([]);
            setResult(null);
            setError(null);
          }}
        />
      )}
    </div>
  );
}
