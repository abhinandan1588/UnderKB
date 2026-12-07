'use client';

import { useEffect, useRef } from 'react';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';

export interface CropperModalProps {
  src: string;
  aspect: number;
  title?: string;
  onCancel: () => void;
  /** Called with the cropped region as a high-quality JPEG blob. */
  onConfirm: (blob: Blob) => void;
}

/** Interactive crop box (cropperjs) used by exam/ID photo presets. */
export function CropperModal({ src, aspect, title, onCancel, onConfirm }: CropperModalProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<Cropper | null>(null);

  useEffect(() => {
    if (!imgRef.current) return;
    const cropper = new Cropper(imgRef.current, {
      aspectRatio: aspect,
      viewMode: 1,
      autoCropArea: 0.92,
      background: true,
      responsive: true,
    });
    cropperRef.current = cropper;
    return () => {
      cropper.destroy();
      cropperRef.current = null;
    };
  }, [aspect]);

  function confirm() {
    const cropper = cropperRef.current;
    if (!cropper) return;
    const canvas = cropper.getCroppedCanvas({
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high',
      fillColor: '#ffffff',
    });
    canvas.toBlob((blob) => blob && onConfirm(blob), 'image/jpeg', 0.95);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true" aria-label={title ?? 'Crop image'}>
      <div className="w-full max-w-xl rounded-2xl bg-white p-4 shadow-2xl">
        <h3 className="mb-3 text-base font-semibold text-slate-900">{title ?? 'Position your crop'}</h3>
        <div className="max-h-[55vh] overflow-hidden rounded-lg bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={imgRef} src={src} alt="Source to crop" className="block max-w-full" />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={confirm}>
            Crop &amp; Process
          </button>
        </div>
      </div>
    </div>
  );
}
