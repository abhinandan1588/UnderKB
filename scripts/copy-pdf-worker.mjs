// Copies the pdf.js worker into public/ so the client-side PDF engine can
// load it locally (no CDN, no upload). Runs on postinstall and prebuild.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs');
const dest = join(root, 'public', 'pdf.worker.min.mjs');

try {
  mkdirSync(join(root, 'public'), { recursive: true });
  copyFileSync(src, dest);
  console.log('[copy-pdf-worker] copied pdf.worker.min.mjs -> public/');
} catch (err) {
  console.warn(
    '[copy-pdf-worker] skipped:',
    err instanceof Error ? err.message : String(err),
    '- run `npm install` first. PDF tools will fall back to the main-thread worker until then.'
  );
}
