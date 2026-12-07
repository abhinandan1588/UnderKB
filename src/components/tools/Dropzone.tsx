'use client';

import { useCallback, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

export interface DropzoneProps {
  accept: string;
  multiple?: boolean;
  label: string;
  hint?: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

/**
 * Drag-and-drop + click-to-browse zone. Fixed min-height guarantees CLS = 0
 * while files are processed and results stream in.
 */
export function Dropzone({ accept, multiple = false, label, hint, disabled = false, onFiles }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);

  const emit = useCallback(
    (list: FileList | null) => {
      if (!list || list.length === 0) return;
      const files = multiple ? Array.from(list) : [list[0]];
      onFiles(files);
    },
    [multiple, onFiles]
  );

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(event) => {
        if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        depth.current += 1;
        if (!disabled) setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        event.preventDefault();
        depth.current -= 1;
        if (depth.current <= 0) {
          depth.current = 0;
          setDragging(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        depth.current = 0;
        setDragging(false);
        if (!disabled) emit(event.dataTransfer.files);
      }}
      className={`flex min-h-[210px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition ${
        dragging
          ? 'border-indigo-500 bg-indigo-50'
          : 'border-slate-300 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/40'
      } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <UploadCloud className={`h-9 w-9 ${dragging ? 'text-indigo-600' : 'text-slate-400'}`} aria-hidden />
      <p className="text-sm font-semibold text-slate-700">{label}</p>
      {hint && <p className="max-w-sm text-xs text-slate-500">{hint}</p>}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          emit(event.target.files);
          event.target.value = '';
        }}
      />
    </div>
  );
}
