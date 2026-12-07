// Unified build for local dev and Cloudflare CI.
//
// IMPORTANT: `opennextjs-cloudflare build` runs this package's `build` npm
// script as its "Building Next.js app" step (see @opennextjs/aws
// build/buildNextApp.js: `${packager} run build`), and it sets
// NEXT_PRIVATE_STANDALONE=true right before doing so. We use that as marker:
//
// - Top-level `npm run build` (local, or CI build command): marker absent →
//   run `next build` with the standalone env, then bundle `.open-next/` via
//   `opennextjs-cloudflare build --skipNextBuild` (skipNextBuild prevents the
//   adapter from calling `npm run build` back — that would loop forever).
// - Adapter-internal call (CI build command = `npx opennextjs-cloudflare build`):
//   marker already set → only run `next build`; the adapter bundles `.open-next/`
//   itself right after, so we must not bundle it twice.
//
// NEVER call `opennextjs-cloudflare build` (without --skipNextBuild) from this
// script or from package.json `build`: infinite recursion.
import { spawnSync } from 'node:child_process';

const insideAdapter = process.env.NEXT_PRIVATE_STANDALONE === 'true';

function run(cmd, args) {
  const result = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      NEXT_PRIVATE_STANDALONE: 'true',
      NEXT_PRIVATE_OUTPUT_TRACE_ROOT: process.cwd(),
    },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('npx', ['next', 'build']);

if (!insideAdapter) {
  run('npx', ['opennextjs-cloudflare', 'build', '--skipNextBuild']);
  // Mirror what `opennextjs-cloudflare deploy` does in its populateCache step:
  // copy the prerendered-page cache into the static assets so the
  // static-assets incremental cache finds them even when deploying with plain
  // `npx wrangler deploy` (the adapter deploy path copies these itself).
  const { cpSync } = await import('node:fs');
  cpSync('.open-next/cache', '.open-next/assets/cdn-cgi/_next_cache', { recursive: true });
  console.log('[build-worker] done: .next + .open-next (worker.js + assets + page cache) ready to deploy');
} else {
  console.log('[build-worker] next build done — OpenNext adapter will bundle .open-next');
}
