# UnderKB — Unified Image & PDF Utility Suite

A production-ready, **100% client-side** web application that combines image and PDF
utilities under a single domain, with **programmatic SEO** built on Static Site
Generation and a guided **Upload → Set Target Size → Convert** workflow.

- **Framework:** Next.js 15 (App Router) + TypeScript (strict)
- **Styling:** Tailwind CSS + lucide-react icons
- **Processing:** everything runs in the user's browser (Canvas, pdf.js, pdf-lib,
  jsPDF, JSZip, browser-image-compression, cropperjs) — **files never leave the device**
- **Deploy targets:** Vercel, Cloudflare Pages, or any static host (`next build`
  produces a full static export in `out/`)

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export -> out/
npm run verify       # sanity-checks out/ (pages, schemas, sitemap, robots, worker)
npm run check:seo    # validates title/description limits, uniqueness, FAQs, links
```

## Brand & domain

All brand identity lives in **`src/config/site.ts`** (name `UnderKB`, domain,
tagline). Canonicals, Open Graph URLs, sitemap and robots derive from it:

- Set `NEXT_PUBLIC_SITE_URL` at build time to override the domain, **or**
- edit `domain` in `src/config/site.ts` (default `https://underkb.com`).

The favicon (`public/favicon.svg`) and the folded-"U" `<Logo />` component
(`src/components/layout/Logo.tsx`) share the same artwork; the Navbar and Footer
both render the Logo component.

## UX workflow (every tool page)

1. **Upload first** — the page loads with only the dropzone (fixed `min-height`, CLS = 0).
2. **Configure** — a File Summary Card (thumbnail / PDF icon, name, highlighted
   original size, Change File button) appears above the settings panel. Programmatic
   pages pre-fill their `defaultConfig` target (e.g. `/compress-pdf-to-100kb` → 100 KB),
   quick-select chips (20/50/100/200/500 KB, 1 MB) update it, and a validation hint
   warns when the file is already under the target. Nothing converts automatically.
3. **Convert** — the primary CTA ("Convert & Compress Now") shows a spinner while
   processing, then a Result Card with Before → After (−%), Download,
   **Adjust Size & Re-convert** (same file stays in memory), Start Over and the
   cross-tool "Continue With..." buttons.

## Architecture

```
src/
├── app/
│   ├── layout.tsx              # Root layout, metadata (+favicon), Navbar, Footer, JSON-LD
│   ├── page.tsx                # Homepage: search + categorized tool grids
│   ├── image-tools/page.tsx    # Image hub (ItemList + BreadcrumbList schema)
│   ├── pdf-tools/page.tsx      # PDF hub
│   ├── [slug]/page.tsx         # SSG tool pages: generateStaticParams + generateMetadata
│   │                           #   + WebApplication / FAQPage / BreadcrumbList JSON-LD
│   ├── sitemap.ts              # XML sitemap for every static route + all tools
│   ├── robots.ts               # robots.txt -> sitemap.xml
│   └── not-found.tsx
├── components/
│   ├── layout/                 # Logo, Navbar (dropdowns), ToolSearch, Footer, Breadcrumbs
│   ├── seo/                    # JsonLd, ToolSeoContent (3-step guide, specs, FAQ), RelatedToolsGrid
│   ├── ToolCard.tsx            # Shared card + grid
│   ├── ToolIcon.tsx            # String -> lucide icon map
│   └── tools/                  # ToolWorkspace (routes by engineType), Dropzone,
│                               #   FileSummaryCard + TargetSizeInput (step 2), CropperModal,
│                               #   ResultPanel (step 3) + one UI per engine
├── config/
│   └── site.ts                 # BRAND CONFIG: name, domain, tagline, description
├── data/
│   └── tools.ts                # SINGLE SOURCE OF TRUTH: 21 tools, pSEO copy,
│                               #   exam presets (SSC/UPSC/PAN/passport), label presets
└── lib/
    ├── engines/
    │   ├── imageEngine.ts      # binary-search KB compressor, unit resizer, converter,
    │   │                       #   photo/signature preset pipeline
    │   └── pdfEngine.ts        # exact-KB PDF compression, merge, split, images->PDF,
    │                           #   PDF->JPG (+ZIP), Flipkart/Meesho label cropper
    ├── workflow.ts             # in-memory cross-tool "Continue with..." handoff
    ├── format.ts               # bytes/percent formatting, download helper
    └── site.ts                 # SITE_URL/pageUrl helpers over config/site.ts
```

## Performance & SEO rules baked in

- Heavy libraries (`pdfjs-dist`, `pdf-lib`, `jspdf`, `jszip`,
  `browser-image-compression`, `cropperjs`) are loaded via dynamic `import()` only
  when the user actually converts a file — they never touch the initial bundle.
- The dropzone and workspace reserve fixed heights (`min-h`) so upload and
  processing states cause **CLS = 0**.
- Every tool page prerenders with a unique `<title>` (≤ 60 chars), meta description
  (≤ 155 chars), canonical, OG/Twitter tags, plus **WebApplication**, **FAQPage**
  (mirroring the visible accordion) and **BreadcrumbList** JSON-LD.
- `npm run check:seo` fails CI if any copy violates the length/uniqueness rules,
  if FAQs are duplicated, or if a `relatedSlugs` link points nowhere.
- The pdf.js worker is copied to `public/` by `scripts/copy-pdf-worker.mjs`
  (runs on postinstall + prebuild) so PDF processing never touches a CDN.

## Adding a new tool (pSEO page in one file)

1. Append an entry to `tools` in `src/data/tools.ts` with `slug`, `category`,
   `engineType`, `defaultConfig` (pre-filled defaults like `{ targetKB: 100 }`),
   unique `seo` copy, `content` (3 how-to steps, specs, features, 3-5 unique FAQs)
   and 6-8 `relatedSlugs`.
2. If it needs a new interaction, add a UI component in `src/components/tools/` and
   route it in `ToolWorkspace.tsx` by `engineType`; extend the matching engine in
   `src/lib/engines/`. Follow the 3-step flow: dropzone only on load, file card +
   settings after upload, CTA to convert, ResultPanel for output.
3. The route, sitemap entry, search index, footer link and related-tool grids pick
   it up automatically — no other file changes required.

## Deploying

- **Cloudflare Workers (default, CI preset):** the repo ships `open-next.config.ts`
  and `wrangler.jsonc`, so both dashboard build commands work:
  `npm run build` (recommended) or `npx opennextjs-cloudflare build`. Both produce
  the full `.open-next/` bundle (worker.js + assets). Keep the deploy command at
  the preset value `npx opennextjs-cloudflare deploy` — it does NOT build anything,
  it only populates caches and runs `wrangler deploy`, so a build must have run
  first. Locally, `npm run deploy` = build + deploy in one step.
  `scripts/build-worker.mjs` implements `npm run build`: it runs `next build` in
  standalone mode and then bundles `.open-next/` via
  `opennextjs-cloudflare build --skipNextBuild`. It detects when the adapter
  invokes it internally (via `NEXT_PRIVATE_STANDALONE`) and skips its own bundle
  step then — this is why the `build` script must never call
  `opennextjs-cloudflare build` without `--skipNextBuild` (infinite recursion).
  `open-next.config.ts` enables the official SSG recipe:
  `staticAssetsIncrementalCache` + `enableCacheInterception` — prerendered pages
  are served straight from the worker's static assets (`cdn-cgi/_next_cache/`),
  populated by the deploy command's cache step and (as a fallback) by
  `scripts/build-worker.mjs`. Do NOT revert to a bare `defineCloudflareConfig()`:
  without an incremental cache override the "dummy" cache makes every lookup
  miss at runtime. `[slug]/page.tsx` intentionally does not set
  `dynamicParams = false` for the same reason — a cache miss must render
  dynamically (and unknown slugs still 404 via `notFound()`), not 404 every
  tool page.
  `npm run verify` checks the prerendered HTML, schemas, sitemap/robots cache and
  worker bundle. Note: `next.config.mjs` intentionally does **not** use
  `output: 'export'` — the OpenNext adapter requires a normal server build, and all
  routes are still prerendered (SSG) so serving stays static-fast.
- **Vercel:** import the repo — detected automatically.
- **Any static host (alternative):** add `output: 'export'` back to
  `next.config.mjs`, run `next build`, and upload the generated `out/` directory.

## Notes

- Exam/label specifications (SSC, UPSC, PAN, Passport, Flipkart, Meesho) are encoded
  from the dimensions supplied by the product requirements; the FAQ copy advises
  users to verify against the latest official notifications.
- Rasterization (used for exact-KB PDF targets) converts pages to images; the UI
  states this clearly and fast-path skips it when the file already fits.
