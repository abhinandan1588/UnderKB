// SEO copy guard: validates title/description length limits, uniqueness, FAQ
// counts, how-to step counts and relatedSlugs integrity in src/data/tools.ts.
// Usage: npm run check:seo
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'src', 'data', 'tools.ts'), 'utf8');

const field = (name) => /'((?:[^'\\]|\\.)*)'/.exec(new RegExp(`${name}:\\s*'`)) ? null : null;
const extract = (block, name) => {
  const match = new RegExp(`${name}:\\s*'((?:[^'\\\\]|\\\\.)*)'`, 'm').exec(block);
  return match ? match[1] : null;
};

// Slice the file into per-tool blocks using "slug: '...'" positions.
const blockStarts = [...source.matchAll(/\n  \{\n    slug: '([a-z0-9-]+)',/g)];
const blocks = blockStarts.map((match, index) => {
  const end = index + 1 < blockStarts.length ? blockStarts[index + 1].index : source.indexOf('];', match.index);
  return { slug: match[1], block: source.slice(match.index, end) };
});
const tools = blocks.map(({ slug, block }) => ({
  slug,
  title: extract(block, 'title'),
  description: extract(block, 'description'),
  h1: extract(block, 'h1'),
  subtitle: extract(block, 'subtitle'),
  priority: Number((/priority:\s*([\d.]+)/.exec(block) || [])[1] ?? 0),
  related: [...block.matchAll(/relatedSlugs: \[([^\]]*)\]/g)].flatMap((m) =>
    m[1]
      .split(',')
      .map((s) => s.trim().replace(/['"]/g, ''))
      .filter(Boolean)
  ),
  faqCount: (block.match(/question:/g) || []).length,
  howToCount: (block.match(/howToSteps: \[\n((?:\s*'.*',?\n){3})\s*\]/) || [])[1]
    ? (block.match(/howToSteps: \[\n((?:\s*'.*',?\n){3})\s*\]/)[1].match(/'/g) || []).length / 2
    : 0,
  specCount: (block.match(/label: '/g) || []).length,
}));

const problems = [];
const slugs = tools.map((tool) => tool.slug);
const seenTitle = new Map();
const seenDesc = new Map();

if (tools.length < 20) problems.push(`Only ${tools.length} tool pages found — minimum is 20.`);

for (const tool of tools) {
  const tag = tool.slug || '(unknown)';
  if (!tool.title) problems.push(`${tag}: missing seo.title`);
  else {
    if (tool.title.length > 60) problems.push(`${tag}: title is ${tool.title.length} chars (> 60): "${tool.title}"`);
    if (seenTitle.has(tool.title)) problems.push(`${tag}: duplicate title with ${seenTitle.get(tool.title)}`);
    seenTitle.set(tool.title, tag);
  }
  if (!tool.description) problems.push(`${tag}: missing seo.description`);
  else {
    if (tool.description.length > 155) problems.push(`${tag}: description is ${tool.description.length} chars (> 155)`);
    if (seenDesc.has(tool.description)) problems.push(`${tag}: duplicate description with ${seenDesc.get(tool.description)}`);
    seenDesc.set(tool.description, tag);
  }
  if (!tool.h1) problems.push(`${tag}: missing h1`);
  if (!tool.subtitle) problems.push(`${tag}: missing subtitle`);
  if (tool.faqCount < 3 || tool.faqCount > 5) problems.push(`${tag}: ${tool.faqCount} FAQs (expected 3-5)`);
  if (tool.howToCount !== 3) problems.push(`${tag}: howToSteps has ${tool.howToCount} steps (expected exactly 3)`);
  if (tool.related.length < 6 || tool.related.length > 8) problems.push(`${tag}: ${tool.related.length} relatedSlugs (expected 6-8)`);
  for (const related of tool.related) {
    if (!slugs.includes(related)) problems.push(`${tag}: related slug "${related}" does not exist`);
  }
  if (!tool.priority) problems.push(`${tag}: missing sitemap priority`);
}

for (const tool of tools) {
  console.log(`${tool.slug.padEnd(30)} title=${String(tool.title).length}  desc=${String(tool.description).length}  faqs=${tool.faqCount}  related=${tool.related.length}`);
}

if (problems.length > 0) {
  console.error(`\n✗ ${problems.length} SEO copy problem(s):`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}
console.log(`\n✓ ${tools.length} tool pages pass all SEO copy checks.`);
