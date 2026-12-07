// Post-build verification: checks the static export in out/ for pages,
// canonicals, JSON-LD, sitemap and robots. Usage: npm run verify
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'out');
const toolsSource = readFileSync(join(root, 'src', 'data', 'tools.ts'), 'utf8');
const slugs = [...toolsSource.matchAll(/slug: '([a-z0-9-]+)',/g)].map((match) => match[1]);

const problems = [];

function readPage(slug) {
  const path = join(outDir, slug, 'index.html');
  if (!existsSync(path)) {
    problems.push(`Missing out/${slug}/index.html`);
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

const home = readPage('.');
check(home, '/', { minJsonLd: 3 });
const imageHub = readPage('image-tools');
check(imageHub, '/image-tools/', { minJsonLd: 2 });
const pdfHub = readPage('pdf-tools');
check(pdfHub, '/pdf-tools/', { minJsonLd: 2 });

let checkedTools = 0;
for (const slug of slugs) {
  const html = readPage(slug);
  if (!html) continue;
  check(html, `/${slug}/`, { minJsonLd: 4, needsFaqSchema: true, needsWebApp: true, needsBreadcrumb: true });
  checkedTools++;
}

// Sitemap & robots
const sitemapPath = join(outDir, 'sitemap.xml');
if (!existsSync(sitemapPath)) problems.push('Missing out/sitemap.xml');
else {
  const sitemap = readFileSync(sitemapPath, 'utf8');
  const entries = (sitemap.match(/<url>/g) || []).length;
  if (entries < slugs.length + 3) problems.push(`sitemap.xml has only ${entries} URLs (expected ${slugs.length + 3})`);
  else console.log(`sitemap.xml: ${entries} URLs`);
}
const robotsPath = join(outDir, 'robots.txt');
if (!existsSync(robotsPath)) problems.push('Missing out/robots.txt');
else {
  const robots = readFileSync(robotsPath, 'utf8');
  if (!robots.includes('Sitemap:')) problems.push('robots.txt missing Sitemap directive');
}

// pdf.js worker copied for client-side PDF tools
if (!existsSync(join(outDir, 'pdf.worker.min.mjs'))) problems.push('Missing out/pdf.worker.min.mjs (copy-pdf-worker script ran?)');

if (problems.length > 0) {
  console.error(`\n✗ Export verification failed with ${problems.length} problem(s):`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}
console.log(`\n✓ Export verified: home + 2 hubs + ${checkedTools}/${slugs.length} tool pages, schemas, sitemap, robots, pdf worker all present.`);
