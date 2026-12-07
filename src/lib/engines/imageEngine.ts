/**
 * Client-side image engine. Everything runs on the local Canvas API — no
 * network, no uploads. Heavy libraries are dynamic-imported only when used.
 */

export type ProgressFn = (phase: string, ratio: number) => void;

export interface CompressionResult {
  blob: Blob;
  width: number;
  height: number;
  quality: number | null;
  iterations: number;
  scaledDown: boolean;
  hitTarget: boolean;
  outputMime: string;
}

const JPEG = 'image/jpeg';
const WEBP = 'image/webp';
const PNG = 'image/png';

/* ---------------- unit conversion ---------------- */

export const mmToPx = (mm: number, dpi: number): number => Math.round((mm / 25.4) * dpi);
export const cmToPx = (cm: number, dpi: number): number => mmToPx(cm * 10, dpi);
export const inchToPx = (inch: number, dpi: number): number => Math.round(inch * dpi);

export function unitToPx(value: number, unit: 'px' | 'cm' | 'mm' | 'inch', dpi: number): number {
  switch (unit) {
    case 'px':
      return Math.round(value);
    case 'cm':
      return cmToPx(value, dpi);
    case 'mm':
      return mmToPx(value, dpi);
    case 'inch':
      return inchToPx(value, dpi);
  }
}

/* ---------------- canvas primitives ---------------- */

export async function loadImageBitmap(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return await createImageBitmap(file);
  }
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function ctx2d(canvas: HTMLCanvasElement, willRead = false): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d', { willReadFrequently: willRead });
  if (!ctx) throw new Error('Canvas is not supported in this browser.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

export function canvasToBlob(canvas: HTMLCanvasElement, mime = JPEG, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error(`This browser cannot encode ${mime}. Try JPG instead.`))),
      mime,
      quality
    );
  });
}

/** Draw the whole bitmap into a canvas of the given size (optionally on a white base). */
export function drawToCanvas(bitmap: ImageBitmap, width: number, height: number, fillWhite = false): HTMLCanvasElement {
  const canvas = makeCanvas(width, height);
  const ctx = ctx2d(canvas);
  if (fillWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Center-crop to the target aspect ("cover"), then scale — used for ID photos. */
export function centerCoverCanvas(bitmap: ImageBitmap, width: number, height: number, fillWhite = true): HTMLCanvasElement {
  const canvas = makeCanvas(width, height);
  const ctx = ctx2d(canvas);
  if (fillWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  const scale = Math.max(width / bitmap.width, height / bitmap.height);
  const sw = width / scale;
  const sh = height / scale;
  const sx = (bitmap.width - sw) / 2;
  const sy = (bitmap.height - sh) / 2;
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, width, height);
  return canvas;
}

/** Contain-fit a source canvas into a target canvas on white (used for signatures). */
export function containCanvas(
  source: HTMLCanvasElement,
  width: number,
  height: number,
  paddingRatio = 0.05
): HTMLCanvasElement {
  const canvas = makeCanvas(width, height);
  const ctx = ctx2d(canvas);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  const pad = Math.round(Math.min(width, height) * paddingRatio);
  const availW = width - pad * 2;
  const availH = height - pad * 2;
  const scale = Math.min(availW / source.width, availH / source.height);
  const w = source.width * scale;
  const h = source.height * scale;
  ctx.drawImage(source, (width - w) / 2, (height - h) / 2, w, h);
  return canvas;
}

/** Trim white margins around ink; keeps a small padding. Used for signatures + labels. */
export function trimWhiteMargins(source: HTMLCanvasElement, threshold = 245, paddingRatio = 0.04): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  if (!w || !h) return source;
  const ctx = ctx2d(source, true);
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const isInk = data[i + 3] > 24 && (data[i] < threshold || data[i + 1] < threshold || data[i + 2] < threshold);
      if (isInk) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return source; // fully white — nothing to trim
  const pad = Math.round(Math.max(w, h) * paddingRatio);
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = makeCanvas(cw, ch);
  ctx2d(out).drawImage(source, minX, minY, cw, ch, 0, 0, cw, ch);
  return out;
}

/* ---------------- binary-search KB compressor ---------------- */

export interface CompressKbOptions {
  mime?: string;
  minQuality?: number;
  maxQuality?: number;
  qualitySteps?: number;
  minDimension?: number;
  maxScaleSteps?: number;
}

/**
 * Compress a canvas to at-or-just-under `targetKB` by binary-searching JPEG/WebP
 * quality; when even the lowest quality misses the target, dimensions are
 * scaled down and the search repeats.
 */
export async function compressCanvasToTargetKb(
  canvas: HTMLCanvasElement,
  targetKB: number,
  options: CompressKbOptions = {},
  onProgress?: ProgressFn
): Promise<CompressionResult> {
  const mime = options.mime ?? JPEG;
  const minQ = options.minQuality ?? 0.3;
  const maxQ = options.maxQuality ?? 0.92;
  const steps = options.qualitySteps ?? 7;
  const minDim = options.minDimension ?? 64;
  const maxScaleSteps = options.maxScaleSteps ?? 10;

  const target = targetKB * 1024;
  let best: { blob: Blob; quality: number; width: number; height: number } | null = null;
  let iterations = 0;
  let scaleSteps = 0;
  let scaledDown = false;

  for (;;) {
    let lo = minQ;
    let hi = maxQ;
    for (let i = 0; i <= steps; i++) {
      const q = lo + (hi - lo) / 2;
      iterations++;
      onProgress?.('Compressing', Math.min(0.98, iterations / (steps * 2)));
      const blob = await canvasToBlob(canvas, mime, q);
      if (blob.size <= target) {
        best = { blob, quality: q, width: canvas.width, height: canvas.height };
        lo = q; // quality can still grow
      } else {
        hi = q;
      }
      if (hi - lo < 0.02) break;
    }
    if (best) break; // found an encoding under target
    if (scaleSteps >= maxScaleSteps || Math.min(canvas.width, canvas.height) <= minDim) break;
    // Cannot fit even at lowest quality — shrink and retry.
    scaleSteps++;
    scaledDown = true;
    const factor = canvas.width > canvas.height ? (minDim + 400) / canvas.width : (minDim + 400) / canvas.height;
    const nextScale = Math.max(0.35, Math.min(0.85, factor * 0.9));
    const nw = Math.max(minDim, Math.round(canvas.width * nextScale));
    const nh = Math.max(minDim, Math.round(canvas.height * nextScale));
    const resized = makeCanvas(nw, nh);
    ctx2d(resized).drawImage(canvas, 0, 0, nw, nh);
    canvas.width = resized.width;
    canvas.height = resized.height;
    ctx2d(canvas).drawImage(resized, 0, 0);
  }

  if (!best) {
    // Absolute fallback: lowest quality, current size.
    const blob = await canvasToBlob(canvas, mime, minQ);
    best = { blob, quality: minQ, width: canvas.width, height: canvas.height };
  }
  onProgress?.('Compressing', 1);
  return {
    blob: best.blob,
    width: best.width,
    height: best.height,
    quality: best.quality,
    iterations,
    scaledDown,
    hitTarget: best.blob.size <= target,
    outputMime: mime,
  };
}

/** High-level: compress any image File/Blob to a KB target (uses a fast pre-pass for huge files). */
export async function compressFileToTargetKb(
  file: Blob,
  targetKB: number,
  mime: string = JPEG,
  onProgress?: ProgressFn
): Promise<CompressionResult> {
  onProgress?.('Decoding', 0.1);
  let bitmap = await loadImageBitmap(file);

  // Fast first pass for grossly oversized files (browser-image-compression uses
  // a web worker to get into the ballpark before the exact search starts).
  if (file.size > targetKB * 1024 * 4) {
    try {
      const mod = await import('browser-image-compression');
      const approx = await mod.default(file as File, {
        maxSizeMB: (targetKB * 1.6) / 1024,
        useWebWorker: true,
        initialQuality: 0.85,
      });
      bitmap.close();
      bitmap = await loadImageBitmap(approx);
    } catch {
      /* fall through with the original bitmap */
    }
  }

  if (file.size <= targetKB * 1024) {
    const result: CompressionResult = {
      blob: file,
      width: bitmap.width,
      height: bitmap.height,
      quality: null,
      iterations: 0,
      scaledDown: false,
      hitTarget: true,
      outputMime: file.type || mime,
    };
    bitmap.close();
    onProgress?.('Done', 1);
    return result; // already compliant — keep the original untouched
  }

  onProgress?.('Searching quality', 0.25);
  const canvas = drawToCanvas(bitmap, bitmap.width, bitmap.height, mime !== PNG);
  const result = await compressCanvasToTargetKb(canvas, targetKB, { mime }, onProgress);
  bitmap.close();
  return result;
}

/* ---------------- resize & convert ---------------- */

export interface ResizeOptions {
  widthPx?: number | null;
  heightPx?: number | null;
  keepAspect?: boolean;
  mime?: string;
  quality?: number;
}

export async function resizeImage(file: Blob, options: ResizeOptions, onProgress?: ProgressFn): Promise<CompressionResult> {
  const bitmap = await loadImageBitmap(file);
  const keepAspect = options.keepAspect ?? true;
  let width = options.widthPx ?? null;
  let height = options.heightPx ?? null;

  if (width && !height && keepAspect) height = Math.round((bitmap.height / bitmap.width) * width);
  if (height && !width && keepAspect) width = Math.round((bitmap.width / bitmap.height) * height);
  if (!width && !height) throw new Error('Enter at least one dimension.');
  if (!width) width = bitmap.width;
  if (!height) height = bitmap.height;

  onProgress?.('Resizing', 0.4);
  const mime = options.mime ?? (file.type === PNG ? PNG : file.type === WEBP ? WEBP : JPEG);
  const canvas = drawToCanvas(bitmap, width, height, mime !== PNG);
  const blob = await canvasToBlob(canvas, mime, options.quality ?? 0.92);
  bitmap.close();
  onProgress?.('Done', 1);
  return {
    blob,
    width,
    height,
    quality: mime === PNG ? null : options.quality ?? 0.92,
    iterations: 1,
    scaledDown: false,
    hitTarget: true,
    outputMime: mime,
  };
}

export type ConvertFormat = 'jpeg' | 'png' | 'webp';

export async function convertImage(
  file: Blob,
  format: ConvertFormat,
  quality = 0.9,
  onProgress?: ProgressFn
): Promise<CompressionResult> {
  onProgress?.('Decoding', 0.2);
  const bitmap = await loadImageBitmap(file);
  const mime = format === 'png' ? PNG : format === 'webp' ? WEBP : JPEG;
  const canvas = drawToCanvas(bitmap, bitmap.width, bitmap.height, mime !== PNG);
  onProgress?.('Converting', 0.6);
  const blob = await canvasToBlob(canvas, mime, mime === PNG ? undefined : quality);
  bitmap.close();
  onProgress?.('Done', 1);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    quality: mime === PNG ? null : quality,
    iterations: 1,
    scaledDown: false,
    hitTarget: true,
    outputMime: mime,
  };
}

/* ---------------- exam / ID photo presets ---------------- */

function presetPx(spec: { widthMM?: number; heightMM?: number; widthPx?: number; heightPx?: number; dpi: number }): {
  width: number;
  height: number;
} {
  if (spec.widthPx && spec.heightPx) return { width: spec.widthPx, height: spec.heightPx };
  if (spec.widthMM && spec.heightMM) return { width: mmToPx(spec.widthMM, spec.dpi), height: mmToPx(spec.heightMM, spec.dpi) };
  throw new Error('Preset is missing dimensions.');
}

function midTargetKb(spec: { kbMin: number; kbMax: number }): number {
  return Math.max(1, Math.round((spec.kbMin + spec.kbMax) / 2));
}

/** Photo preset: center-cover crop to the preset aspect, resize, compress into the KB window. */
export async function applyPhotoPreset(
  file: Blob,
  spec: { widthMM?: number; heightMM?: number; widthPx?: number; heightPx?: number; dpi: number; kbMin: number; kbMax: number },
  onProgress?: ProgressFn
): Promise<CompressionResult> {
  const { width, height } = presetPx(spec);
  onProgress?.('Cropping', 0.15);
  const bitmap = await loadImageBitmap(file);
  const canvas = centerCoverCanvas(bitmap, width, height, true);
  bitmap.close();
  onProgress?.('Compressing', 0.4);
  const result = await compressCanvasToTargetKb(canvas, midTargetKb(spec), { mime: JPEG }, onProgress);
  return result;
}

/** Signature preset: trim white margins, contain-fit into the preset box, compress into the window. */
export async function applySignaturePreset(
  file: Blob,
  spec: { widthMM?: number; heightMM?: number; widthPx?: number; heightPx?: number; dpi: number; kbMin: number; kbMax: number },
  onProgress?: ProgressFn
): Promise<CompressionResult> {
  onProgress?.('Trimming', 0.15);
  const bitmap = await loadImageBitmap(file);
  const natural = drawToCanvas(bitmap, bitmap.width, bitmap.height, false);
  bitmap.close();
  const trimmed = trimWhiteMargins(natural);
  onProgress?.('Resizing', 0.4);
  const { width, height } = presetPx(spec);
  const canvas = containCanvas(trimmed, width, height, 0.06);
  onProgress?.('Compressing', 0.6);
  return compressCanvasToTargetKb(canvas, midTargetKb(spec), { mime: JPEG }, onProgress);
}
