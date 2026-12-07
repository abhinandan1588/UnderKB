/**
 * Client-side PDF engine: compression (exact KB), merge, split, image→PDF,
 * PDF→JPG and thermal label cropping. All libraries are dynamically imported
 * so they only load when a tool actually runs. No file ever leaves the browser.
 */

import type { ProgressFn } from './imageEngine';
import { canvasToBlob, mmToPx, trimWhiteMargins } from './imageEngine';

const PDF_MIME = 'application/pdf';
const WORKER_SRC = '/pdf.worker.min.mjs';

/* ---------------- pdf.js loading ---------------- */

type PdfjsModule = typeof import('pdfjs-dist');
let pdfjsPromise: Promise<PdfjsModule> | null = null;

function loadPdfjs(): Promise<PdfjsModule> {
  pdfjsPromise ??= import('pdfjs-dist').then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = WORKER_SRC;
    return pdfjs;
  });
  return pdfjsPromise;
}

async function readBytes(file: Blob): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}

/* ---------------- internal helpers ---------------- */

interface PageSize {
  widthPt: number;
  heightPt: number;
}

async function renderPageToCanvas(
  page: import('pdfjs-dist').PDFPageProxy,
  scale: number
): Promise<HTMLCanvasElement> {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const task = page.render({ canvasContext: ctx, viewport });
  await task.promise;
  return canvas;
}

async function getDocumentSafe(bytes: Uint8Array) {
  const pdfjs = await loadPdfjs();
  try {
    return await pdfjs.getDocument({ data: bytes }).promise;
  } catch (err) {
    if (err instanceof Error && err.name === 'PasswordException') {
      throw new Error('This PDF is password-protected. Remove the password and try again.');
    }
    throw err;
  }
}

async function buildPdfFromJpegs(
  pages: { dataUrl: string; size: PageSize }[]
): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  if (pages.length === 0) throw new Error('No pages to build.');
  const first = pages[0].size;
  const doc = new jsPDF({
    unit: 'pt',
    format: [first.widthPt, first.heightPt],
    orientation: first.widthPt > first.heightPt ? 'landscape' : 'portrait',
    compress: true,
  });
  pages.forEach((page, index) => {
    if (index > 0) doc.addPage([page.size.widthPt, page.size.heightPt], page.size.widthPt > page.size.heightPt ? 'landscape' : 'portrait');
    doc.addImage(page.dataUrl, 'JPEG', 0, 0, page.size.widthPt, page.size.heightPt);
  });
  return doc.output('blob');
}

/* ---------------- exact-KB PDF compression ---------------- */

export interface PdfCompressResult {
  blob: Blob;
  bytesBefore: number;
  bytesAfter: number;
  pages: number;
  rasterized: boolean;
  hitTarget: boolean;
  jpegQuality: number | null;
  renderScale: number | null;
}

interface RasterizeOutcome {
  blob: Blob;
  bytesAfter: number;
  rasterized: boolean;
  hitTarget: boolean;
  jpegQuality: number | null;
  renderScale: number | null;
}

function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes.buffer as ArrayBuffer], { type: PDF_MIME });
}

const SCALES = [2, 1.6, 1.3, 1, 0.8, 0.6, 0.45, 0.32];

async function rasterizeToSize(
  doc: import('pdfjs-dist').PDFDocumentProxy,
  pageSizes: PageSize[],
  target: number,
  onProgress?: ProgressFn
): Promise<RasterizeOutcome> {
  const pageCount = pageSizes.length;
  const startScale = pageCount > 30 ? 1 : pageCount > 14 ? 1.3 : 2;
  let best: { blob: Blob; quality: number; scale: number } | null = null;

  for (const scale of SCALES) {
    if (scale < startScale && best) break;
    onProgress?.(`Rendering pages @ ${Math.round(scale * 72)} DPI`, 0.05);
    const canvases: (HTMLCanvasElement | null)[] = new Array(pageCount).fill(null);
    try {
      for (let i = 1; i <= pageCount; i++) {
        const page = await doc.getPage(i);
        canvases[i - 1] = await renderPageToCanvas(page, scale);
        page.cleanup();
        onProgress?.(`Rendering pages @ ${Math.round(scale * 72)} DPI`, 0.05 + 0.2 * (i / pageCount));
      }
      // Binary search on JPEG quality using the cached canvases (re-encode is cheap).
      let lo = 0.35;
      let hi = 0.9;
      for (let step = 0; step <= 6; step++) {
        const q = lo + (hi - lo) / 2;
        const pages: { dataUrl: string; size: PageSize }[] = [];
        for (let i = 0; i < pageCount; i++) {
          const canvas = canvases[i];
          if (canvas) pages.push({ dataUrl: canvas.toDataURL('image/jpeg', q), size: pageSizes[i] });
        }
        const blob = await buildPdfFromJpegs(pages);
        if (blob.size <= target) {
          best = { blob, quality: q, scale };
        } else {
          hi = q;
          if (q - lo < 0.06 && !best) break;
          continue;
        }
        lo = q;
        if (hi - lo < 0.04) break;
      }
      if (best) {
        onProgress?.('Finalizing', 0.95);
        return {
          bytesAfter: best.blob.size,
          rasterized: true,
          hitTarget: best.blob.size <= target,
          jpegQuality: best.quality,
          renderScale: best.scale,
          blob: best.blob,
        };
      }
      // Not small enough at this scale — canvases are dropped and we retry smaller.
    } finally {
      canvases.forEach((canvas) => {
        if (canvas) {
          canvas.width = 1;
          canvas.height = 1;
        }
      });
    }
  }

  // Last resort: minimum scale, lowest quality.
  onProgress?.('Finalizing', 0.95);
  const minScale = SCALES[SCALES.length - 1];
  const pages: { dataUrl: string; size: PageSize }[] = [];
  for (let i = 1; i <= pageCount; i++) {
    const page = await doc.getPage(i);
    const canvas = await renderPageToCanvas(page, minScale);
    pages.push({ dataUrl: canvas.toDataURL('image/jpeg', 0.3), size: pageSizes[i - 1] });
    page.cleanup();
  }
  const blob = await buildPdfFromJpegs(pages);
  return {
    bytesAfter: blob.size,
    rasterized: true,
    hitTarget: blob.size <= target,
    jpegQuality: 0.3,
    renderScale: minScale,
    blob,
  };
}

/** Compress a PDF to an exact KB target. Fast-path keeps files already under target untouched. */
export async function compressPdf(file: File, targetKB: number, onProgress?: ProgressFn): Promise<PdfCompressResult> {
  const bytes = await readBytes(file);
  const bytesBefore = bytes.byteLength;
  const target = targetKB * 1024;

  if (bytesBefore <= target) {
    return {
      blob: pdfBlob(bytes),
      bytesBefore,
      bytesAfter: bytesBefore,
      pages: 0,
      rasterized: false,
      hitTarget: true,
      jpegQuality: null,
      renderScale: null,
    };
  }

  onProgress?.('Opening document', 0.02);
  const doc = await getDocumentSafe(bytes);
  const pageCount = doc.numPages;
  const pageSizes: PageSize[] = [];
  for (let i = 1; i <= pageCount; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    pageSizes.push({ widthPt: viewport.width, heightPt: viewport.height });
    page.cleanup();
  }

  const result = await rasterizeToSize(doc, pageSizes, target, onProgress);
  await doc.destroy();
  return {
    blob: result.blob,
    bytesBefore,
    bytesAfter: result.bytesAfter,
    pages: pageCount,
    rasterized: result.rasterized,
    hitTarget: result.hitTarget,
    jpegQuality: result.jpegQuality,
    renderScale: result.renderScale,
  };
}

/* ---------------- merge & split ---------------- */

export async function mergePdfs(files: File[], onProgress?: ProgressFn): Promise<{ blob: Blob; pageCounts: number[] }> {
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  const pageCounts: number[] = [];
  for (let i = 0; i < files.length; i++) {
    const bytes = await readBytes(files[i]);
    const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const indices = src.getPageIndices();
    const copied = await out.copyPages(src, indices);
    copied.forEach((page) => out.addPage(page));
    pageCounts.push(indices.length);
    onProgress?.(`Merging ${files[i].name}`, (i + 1) / files.length);
  }
  const outBytes = await out.save();
  return { blob: pdfBlob(outBytes), pageCounts };
}

export type PageSelectionResult = { ok: true; pages: number[] } | { ok: false; error: string };

/** Parse "1-3, 5" (1-based) into a sorted, deduped page list. */
export function parsePageSelection(input: string, pageCount: number): PageSelectionResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: 'Enter pages like 1-3, 5.' };
  const pages = new Set<number>();
  for (const part of trimmed.split(',')) {
    const token = part.trim();
    if (!token) continue;
    const range = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      if (start < 1 || end < 1 || start > pageCount || end > pageCount || start > end) {
        return { ok: false, error: `Range ${token} is outside 1-${pageCount}.` };
      }
      for (let p = start; p <= end; p++) pages.add(p);
    } else if (/^\d+$/.test(token)) {
      const p = Number(token);
      if (p < 1 || p > pageCount) return { ok: false, error: `Page ${p} is outside 1-${pageCount}.` };
      pages.add(p);
    } else {
      return { ok: false, error: `Cannot parse "${token}". Use formats like 1-3 or 5.` };
    }
  }
  const list = [...pages].sort((a, b) => a - b);
  if (list.length === 0) return { ok: false, error: 'No pages selected.' };
  return { ok: true, pages: list };
}

export async function splitPdf(file: File, pages: number[]): Promise<{ blob: Blob; extracted: number }> {
  const { PDFDocument } = await import('pdf-lib');
  const src = await PDFDocument.load(await readBytes(file), { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const zeroBased = pages.map((p) => p - 1).filter((p) => p >= 0 && p < src.getPageCount());
  const copied = await out.copyPages(src, zeroBased);
  copied.forEach((page) => out.addPage(page));
  const bytes = await out.save();
  return { blob: pdfBlob(bytes), extracted: zeroBased.length };
}

export interface PageThumb {
  pageNum: number;
  width: number;
  height: number;
  dataUrl: string;
}

/** Render low-res thumbnails of every page (capped) for the visual split/convert pickers. */
export async function renderPageThumbnails(file: File, maxPages = 60): Promise<PageThumb[]> {
  const doc = await getDocumentSafe(await readBytes(file));
  const pageCount = Math.min(doc.numPages, maxPages);
  const thumbs: PageThumb[] = [];
  for (let i = 1; i <= pageCount; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(1.5, 200 / base.width);
    const canvas = await renderPageToCanvas(page, Math.max(0.2, scale));
    thumbs.push({
      pageNum: i,
      width: base.width,
      height: base.height,
      dataUrl: canvas.toDataURL('image/jpeg', 0.7),
    });
    page.cleanup();
    canvas.width = 1;
    canvas.height = 1;
  }
  await doc.destroy();
  return thumbs;
}

/* ---------------- images → PDF ---------------- */

export interface ImageToPdfOptions {
  pageSize: 'a4' | 'fit';
  marginMM?: number;
  targetKB?: number;
}

export async function imagesToPdf(
  files: File[],
  options: ImageToPdfOptions,
  onProgress?: ProgressFn
): Promise<{ blob: Blob; images: number; compressed: boolean; hitTarget: boolean }> {
  const { jsPDF } = await import('jspdf');
  const A4 = { w: 595.28, h: 841.89 };
  const marginPt = ((options.marginMM ?? 12) / 25.4) * 72;
  let doc: import('jspdf').jsPDF | null = null;
  const { loadImageBitmap, drawToCanvas } = await import('./imageEngine');

  for (let i = 0; i < files.length; i++) {
    const bitmap = await loadImageBitmap(files[i]);
    const canvas = drawToCanvas(bitmap, bitmap.width, bitmap.height, true);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    bitmap.close();
    const iw = canvas.width * 0.75; // CSS px → pt
    const ih = canvas.height * 0.75;
    canvas.width = 1;
    canvas.height = 1;

    if (options.pageSize === 'fit') {
      if (!doc) doc = new jsPDF({ unit: 'pt', format: [iw, ih], orientation: iw > ih ? 'landscape' : 'portrait', compress: true });
      else doc.addPage([iw, ih], iw > ih ? 'landscape' : 'portrait');
      doc.addImage(dataUrl, 'JPEG', 0, 0, iw, ih);
    } else {
      const landscape = iw > ih;
      const pw = landscape ? A4.h : A4.w;
      const ph = landscape ? A4.w : A4.h;
      if (!doc) doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: landscape ? 'landscape' : 'portrait', compress: true });
      else doc.addPage('a4', landscape ? 'landscape' : 'portrait');
      const availW = pw - marginPt * 2;
      const availH = ph - marginPt * 2;
      const scale = Math.min(availW / iw, availH / ih);
      const w = iw * scale;
      const h = ih * scale;
      doc.addImage(dataUrl, 'JPEG', (pw - w) / 2, (ph - h) / 2, w, h);
    }
    onProgress?.(`Adding image ${i + 1}/${files.length}`, (i + 1) / (files.length + 1));
  }

  if (!doc) throw new Error('Add at least one image.');
  const initial = doc.output('blob');

  if (!options.targetKB || initial.size <= options.targetKB * 1024) {
    return { blob: initial, images: files.length, compressed: false, hitTarget: true };
  }

  // Exact-KB path: rasterize the assembled PDF down to the target.
  onProgress?.('Compressing to target', 0.6);
  const doc2 = await getDocumentSafe(await readBytes(initial));
  const pageSizes: PageSize[] = [];
  for (let i = 1; i <= doc2.numPages; i++) {
    const page = await doc2.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    pageSizes.push({ widthPt: viewport.width, heightPt: viewport.height });
    page.cleanup();
  }
  const result = await rasterizeToSize(doc2, pageSizes, options.targetKB * 1024, onProgress);
  await doc2.destroy();
  return { blob: result.blob, images: files.length, compressed: true, hitTarget: result.hitTarget };
}

/* ---------------- PDF → JPG ---------------- */

export async function pdfToJpg(
  file: File,
  options: { dpi: number; pages?: number[]; quality?: number },
  onProgress?: ProgressFn
): Promise<{ name: string; blob: Blob; pageNum: number }[]> {
  const doc = await getDocumentSafe(await readBytes(file));
  const base = file.name.replace(/\.[^.]+$/, '') || 'page';
  const selected = options.pages ?? Array.from({ length: doc.numPages }, (_, i) => i + 1);
  const results: { name: string; blob: Blob; pageNum: number }[] = [];
  for (let i = 0; i < selected.length; i++) {
    const pageNum = selected[i];
    if (pageNum < 1 || pageNum > doc.numPages) continue;
    const page = await doc.getPage(pageNum);
    const canvas = await renderPageToCanvas(page, options.dpi / 72);
    const blob = await canvasToBlob(canvas, 'image/jpeg', options.quality ?? 0.92);
    results.push({ name: `${base}-page-${String(pageNum).padStart(2, '0')}.jpg`, blob, pageNum });
    page.cleanup();
    canvas.width = 1;
    canvas.height = 1;
    onProgress?.(`Converting page ${pageNum}`, (i + 1) / selected.length);
  }
  await doc.destroy();
  return results;
}

export async function zipBlobs(entries: { name: string; blob: Blob }[]): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  entries.forEach((entry) => zip.file(entry.name, entry.blob));
  return zip.generateAsync({ type: 'blob', compression: 'STORE' });
}

/* ---------------- e-commerce label cropping ---------------- */

export async function cropLabelPdf(
  file: File,
  presetId: 'flipkart' | 'meesho',
  onProgress?: ProgressFn
): Promise<{ blob: Blob; labels: number }> {
  const outW = mmToPx(100, 300);
  const outH = mmToPx(150, 300);
  const doc = await getDocumentSafe(await readBytes(file));
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'pt', format: [mmToPx(100, 72), mmToPx(150, 72)], orientation: 'portrait', compress: true });
  let labels = 0;

  for (let i = 1; i <= doc.numPages; i++) {
    onProgress?.(`Analyzing page ${i}/${doc.numPages}`, i / doc.numPages);
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = 3;
    const canvas = await renderPageToCanvas(page, scale);
    page.cleanup();

    // Wide pages (2-up sheets) are split into halves; otherwise the full page is used.
    const regions: { sx: number; sy: number; sw: number; sh: number }[] =
      base.width / base.height > 1.25
        ? [
            { sx: 0, sy: 0, sw: canvas.width / 2, sh: canvas.height },
            { sx: canvas.width / 2, sy: 0, sw: canvas.width / 2, sh: canvas.height },
          ]
        : [{ sx: 0, sy: 0, sw: canvas.width, sh: canvas.height }];

    for (const region of regions) {
      // Downscaled scan for the ink bounding box.
      const scanW = 320;
      const scanH = Math.max(1, Math.round((region.sh / region.sw) * scanW));
      const scan = document.createElement('canvas');
      scan.width = scanW;
      scan.height = scanH;
      const sctx = scan.getContext('2d', { willReadFrequently: true });
      if (!sctx) throw new Error('Canvas is not supported in this browser.');
      sctx.fillStyle = '#ffffff';
      sctx.fillRect(0, 0, scanW, scanH);
      sctx.drawImage(canvas, region.sx, region.sy, region.sw, region.sh, 0, 0, scanW, scanH);

      const data = sctx.getImageData(0, 0, scanW, scanH).data;
      let minX = scanW;
      let minY = scanH;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < scanH; y++) {
        for (let x = 0; x < scanW; x++) {
          const idx = (y * scanW + x) * 4;
          const isInk = data[idx + 3] > 24 && (data[idx] < 235 || data[idx + 1] < 235 || data[idx + 2] < 235);
          if (isInk) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      scan.width = 1;
      scan.height = 1;
      if (maxX < 0 || (maxX - minX) * (maxY - minY) < scanW * scanH * 0.02) continue; // empty region

      // Map the bounding box back to the full-res render with 2% padding.
      const kx = region.sw / scanW;
      const ky = region.sh / scanH;
      const padX = (maxX - minX) * 0.02 * kx;
      const padY = (maxY - minY) * 0.02 * ky;
      const sx = region.sx + Math.max(0, minX * kx - padX);
      const sy = region.sy + Math.max(0, minY * ky - padY);
      const sw = Math.min(canvas.width - sx, (maxX - minX + 1) * kx + padX * 2);
      const sh = Math.min(canvas.height - sy, (maxY - minY + 1) * ky + padY * 2);

      // Contain-fit the cropped label onto the white thermal page.
      const out = document.createElement('canvas');
      out.width = outW;
      out.height = outH;
      const octx = out.getContext('2d');
      if (!octx) throw new Error('Canvas is not supported in this browser.');
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, outW, outH);
      const fit = Math.min((outW * 0.96) / sw, (outH * 0.96) / sh);
      const w = sw * fit;
      const h = sh * fit;
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(canvas, sx, sy, sw, sh, (outW - w) / 2, (outH - h) / 2, w, h);
      const dataUrl = out.toDataURL('image/jpeg', 0.85);
      out.width = 1;
      out.height = 1;
      if (labels > 0) pdf.addPage([mmToPx(100, 72), mmToPx(150, 72)], 'portrait');
      pdf.addImage(dataUrl, 'JPEG', 0, 0, mmToPx(100, 72), mmToPx(150, 72));
      labels++;
    }
    canvas.width = 1;
    canvas.height = 1;
  }

  await doc.destroy();
  if (labels === 0) throw new Error('No printed label content was detected on any page.');
  return { blob: pdf.output('blob'), labels };
}

// trimWhiteMargins is re-exported for potential label workflows that need manual trimming.
export { trimWhiteMargins };
