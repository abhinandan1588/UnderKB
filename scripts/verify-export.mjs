// Post-build verification for the Cloudflare (OpenNext) build output.
// Checks the prerendered page HTML in .next/server/app, the .open-next bundle
// (worker + static assets) and the route cache (robots/sitemap).
// Usage: npm run verify
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = join(root, '.next', 'server', 'app');
const openNextDir = join(root, '.open-next');
const assetsDir = join(openNextDir, 'assets');
const cacheDir = join(openNextDir, 'cache');
const toolsSource = readFileSync(join(root, 'src', 'data', 'tools.ts'), 'utf8');
const slugs = [...toolsSource.matchAll(/slug: '([a-z0-9-]+)',/g)].map((match) => match[1]);

const problems = [];

// --- .open-next bundle sanity --------------------------------------------
if (!existsSync(join(openNextDir, 'worker.js'))) problems.push('Missing .open-next/worker.js (run `npx opennextjs-cloudflare build`)');
for (const asset of ['favicon.svg', 'pdf.worker.min.mjs']) {
  if (!existsSync(join(assetsDir, asset))) problems.push(`Missing .open-next/assets/${asset}`);
}
if (!existsSync(join(assetsDir, '_next'))) problems.push('Missing .open-next/assets/_next (client chunks)');

// --- prerendered page HTML ------------------------------------------------
function readPage(slug) {
  const path = join(pagesDir, `${slug}.html`);
  if (!existsSync(path)) {
    problems.push(`Missing .next/server/app/${slug}.html (page not prerendered)`);
    return null;
  }
  return readFileSync(path, 'utf8');
}

function check(pageHtml, slug, opts) {
  if (!pageHtml) return;
  if (!pageHtml.includes('<h1')) problems.push(`${slug}: no <h1> found`);
  if (!pageHtml.includes('rel="canonical"')) problems.push(`${slug}: no canonical link`);
  const jsonLdCount = (pageHtml.match(/application\/ld\+json/g) || []).length;
  if (opts.minJsonLd && jsonLdCount < opts.minJsonLd) {
    problems.push(`${slug}: only ${jsonLdCount} JSON-LD blocks (expected >= ${opts.minJsonLd})`);
  }
  if (opts.needsFaqSchema && !pageHtml.includes('"FAQPage"')) problems.push(`${slug}: FAQPage schema missing`);
  if (opts.needsWebApp && !pageHtml.includes('"WebApplication"')) problems.push(`${slug}: WebApplication schema missing`);
  if (opts.needsBreadcrumb && !pageHtml.includes('"BreadcrumbList"')) problems.push(`${slug}: BreadcrumbList schema missing`);
}

const home = readPage('index');
check(home, '/', { minJsonLd: 3 });
check(readPage('image-tools'), '/image-tools/', { minJsonLd: 2 });
check(readPage('pdf-tools'), '/pdf-tools/', { minJsonLd: 2 });

let checkedTools = 0;
for (const slug of slugs) {
  const html = readPage(slug);
  if (!html) continue;
  check(html, `/${slug}/`, { minJsonLd: 4, needsFaqSchema: true, needsWebApp: true, needsBreadcrumb: true });
  checkedTools++;
}

// --- route cache: robots.txt + sitemap.xml -------------------------------
function findCacheFile(routeName) {
  const matches = [];
  const stack = [cacheDir];
  while (stack.length > 0) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.name === `${routeName}.cache`) matches.push(full);
    }
  }
  return matches[0];
}

const robotsCache = findCacheFile('robots.txt');
if (!robotsCache) problems.push('Missing robots.txt route in .open-next/cache');
else if (!readFileSync(robotsCache, 'utf8').includes('Sitemap:')) problems.push('robots.txt cache missing Sitemap directive');

const sitemapCache = findCacheFile('sitemap.xml');
if (!sitemapCache) problems.push('Missing sitemap.xml route in .open-next/cache');
else {
  const sitemap = readFileSync(sitemapCache, 'utf8');
  const entries = (sitemap.match(/<url>/g) || []).length;
  if (entries < slugs.length + 3) problems.push(`sitemap.xml has only ${entries} URLs (expected ${slugs.length + 3})`);
  else console.log(`sitemap.xml: ${entries} URLs`);
}

if (problems.length > 0) {
  console.error(`\n✗ Export verification failed with ${problems.length} problem(s):`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}
console.log(`\n✓ Export verified: OpenNext bundle + home + 2 hubs + ${checkedTools}/${slugs.length} prerendered tool pages, schemas, sitemap & robots cache, favicon & pdf worker assets all present.`);
