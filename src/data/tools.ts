/**
 * Single source of truth for every tool page, hub link and piece of pSEO copy.
 * `src/app/[slug]/page.tsx` prerenders one static page per entry (SSG).
 */

export type ToolCategory = 'image' | 'pdf';

export type EngineType =
  | 'compress-image'
  | 'resize-image'
  | 'convert-image'
  | 'photo-preset'
  | 'compress-pdf'
  | 'merge-pdf'
  | 'split-pdf'
  | 'image-to-pdf'
  | 'pdf-to-jpg'
  | 'label-cropper';

export interface ToolDefaultConfig {
  targetKB?: number;
  preset?: string;
  format?: 'jpeg' | 'png' | 'webp';
  pageSize?: 'a4' | 'fit';
}

export interface ToolSeo {
  /** <title> — must stay ≤ 60 characters. */
  title: string;
  /** meta description — must stay ≤ 155 characters. */
  description: string;
  h1: string;
  subtitle: string;
  keywords: string[];
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface ToolContent {
  howToSteps: string[];
  specsTable?: SpecRow[];
  features: string[];
  faqs: Faq[];
}

export interface Tool {
  slug: string;
  name: string;
  shortDescription: string;
  category: ToolCategory;
  engineType: EngineType;
  icon: string;
  defaultConfig: ToolDefaultConfig;
  seo: ToolSeo;
  content: ToolContent;
  relatedSlugs: string[];
  /** Sitemap priority for this page. */
  priority: number;
}

/* ------------------------------------------------------------------ */
/* Exam & ID photo presets (also consumed by the image engine)         */
/* ------------------------------------------------------------------ */

export interface PhotoPresetSpec {
  label: string;
  widthMM?: number;
  heightMM?: number;
  widthPx?: number;
  heightPx?: number;
  dpi: number;
  kbMin: number;
  kbMax: number;
}

export interface ExamPreset {
  id: string;
  label: string;
  photo: PhotoPresetSpec;
  signature?: PhotoPresetSpec;
  note: string;
}

export const EXAM_PRESETS: Record<string, ExamPreset> = {
  passport: {
    id: 'passport',
    label: 'Passport Photo',
    photo: { label: 'Passport photo', widthMM: 35, heightMM: 45, dpi: 300, kbMin: 20, kbMax: 50 },
    note: '3.5 x 4.5 cm is the standard size accepted by most passport and visa applications (India, Schengen, UK and others).',
  },
  ssc: {
    id: 'ssc',
    label: 'SSC Photo & Signature',
    photo: { label: 'SSC photo', widthMM: 35, heightMM: 45, dpi: 300, kbMin: 20, kbMax: 50 },
    signature: { label: 'SSC signature', widthMM: 40, heightMM: 20, dpi: 300, kbMin: 10, kbMax: 20 },
    note: 'SSC online forms accept a 3.5 x 4.5 cm photograph (20-50 KB) and a 4.0 x 2.0 cm signature (10-20 KB) in JPG.',
  },
  pan: {
    id: 'pan',
    label: 'PAN Card Photo & Signature',
    photo: { label: 'PAN photo', widthMM: 25, heightMM: 35, dpi: 200, kbMin: 10, kbMax: 50 },
    signature: { label: 'PAN signature', widthMM: 20, heightMM: 45, dpi: 200, kbMin: 10, kbMax: 50 },
    note: 'PAN applications expect a 2.5 x 3.5 cm photo at 200 DPI and a 2 x 4.5 cm signature, each below 50 KB.',
  },
  upsc: {
    id: 'upsc',
    label: 'UPSC Photo & Signature',
    photo: { label: 'UPSC photo', widthPx: 350, heightPx: 450, dpi: 300, kbMin: 20, kbMax: 300 },
    signature: { label: 'UPSC signature', widthPx: 350, heightPx: 150, dpi: 300, kbMin: 20, kbMax: 300 },
    note: 'UPSC online modules ask for a 350 x 450 px photograph and a 350 x 150 px signature, 20-300 KB each. Always confirm against the latest notification.',
  },
};

export interface LabelPreset {
  id: 'flipkart' | 'meesho';
  label: string;
  outputWidthMM: number;
  outputHeightMM: number;
  dpi: number;
  description: string;
}

export const LABEL_PRESETS: Record<'flipkart' | 'meesho', LabelPreset> = {
  flipkart: {
    id: 'flipkart',
    label: 'Flipkart',
    outputWidthMM: 100,
    outputHeightMM: 150,
    dpi: 300,
    description: 'Auto-trims whitespace from Flipkart shipping labels (including 2-up A4 sheets) and maps each label onto a 4 x 6 inch thermal page.',
  },
  meesho: {
    id: 'meesho',
    label: 'Meesho',
    outputWidthMM: 100,
    outputHeightMM: 150,
    dpi: 300,
    description: 'Auto-crops Meesho label PDFs to their printed content and refits them to a 100 x 150 mm thermal printer roll.',
  },
};

/* ------------------------------------------------------------------ */
/* Tools                                                               */
/* ------------------------------------------------------------------ */

export const tools: Tool[] = [
  {
    slug: 'compress-image',
    name: 'Compress Image',
    shortDescription: 'Shrink JPG, PNG or WebP to an exact KB target with binary-search precision.',
    category: 'image',
    engineType: 'compress-image',
    icon: 'Shrink',
    defaultConfig: {},
    seo: {
      title: 'Compress Image to Exact KB — Free & Private',
      description:
        'Compress JPG, PNG or WebP images to an exact KB target with a binary-search engine. Runs 100% in your browser — files never leave your device.',
      h1: 'Compress Image to an Exact KB Size',
      subtitle: 'Pick any target — 20KB, 50KB, 100KB or custom — and get the highest quality that fits.',
      keywords: ['compress image', 'image compressor', 'compress jpg', 'reduce image size', 'exact kb compression', 'image size reducer'],
    },
    content: {
      howToSteps: [
        'Drop or select one or more images — nothing is uploaded, the file opens straight in your browser memory.',
        'Choose your target size in KB (or take the suggested one) and optionally pick JPEG or WebP output.',
        'Press Compress. A binary-search loop finds the best quality/dimension combo and the download button appears instantly.',
      ],
      specsTable: [
        { label: 'Accepted inputs', value: 'JPG, JPEG, PNG, WebP, BMP, GIF (first frame)' },
        { label: 'Output formats', value: 'JPEG or WebP (PNG inputs are flattened onto white)' },
        { label: 'Size targeting', value: 'Binary search on quality, then smart downscaling' },
        { label: 'Batch mode', value: 'Unlimited images, processed one by one locally' },
      ],
      features: [
        'Exact KB targeting — lands at or just under your limit, never over',
        'Quality-first search: dimensions are only scaled when quality alone cannot reach the target',
        'Batch compression with per-file before/after comparison',
        'Zero uploads, no queues, no watermark, no sign-up',
        'Instant preview of every compressed result',
      ],
      faqs: [
        {
          question: 'How does the exact-KB compression work?',
          answer:
            'The engine repeatedly encodes your image at different JPEG/WebP quality levels using a binary search, and only reduces pixel dimensions if even the lowest sensible quality cannot fit the target. That is why results stay sharper than one-size-fits-all optimizers.',
        },
        {
          question: 'Will compression always hit my target exactly?',
          answer:
            'It lands at or just below the target in almost every case. For extreme targets (for example 5KB from a 6000 px photo) the tool also scales down dimensions and reports the final size, so you always know what you get.',
        },
        {
          question: 'Are my photos uploaded to a server?',
          answer:
            'No. Every step runs inside your browser tab using the Canvas API, so the file never leaves your device — the page even works offline once loaded.',
        },
        {
          question: 'Which format should I choose for forms and portals?',
          answer:
            'JPEG is accepted almost everywhere and gives the smallest files for photos. Use WebP for web assets and PNG only when you need transparency.',
        },
      ],
    },
    relatedSlugs: ['compress-image-to-20kb', 'compress-image-to-50kb', 'compress-image-to-100kb', 'resize-image', 'image-converter', 'image-to-pdf', 'compress-pdf'],
    priority: 0.8,
  },
  {
    slug: 'resize-image',
    name: 'Resize Image',
    shortDescription: 'Resize by px, cm, mm or inch with DPI control and aspect-ratio lock.',
    category: 'image',
    engineType: 'resize-image',
    icon: 'Scaling',
    defaultConfig: {},
    seo: {
      title: 'Resize Image in PX, CM, MM or Inch (DPI)',
      description:
        'Resize images by pixels, centimeters, millimeters or inches with configurable DPI for print-quality results. Free, private and instant in your browser.',
      h1: 'Resize Image by Pixels, CM, MM or Inch',
      subtitle: 'Print-ready resizing with DPI control (default 300) and an aspect-ratio lock that keeps photos distortion-free.',
      keywords: ['resize image', 'image resizer', 'cm to pixels', 'mm to px', 'resize image dpi', 'image dimension changer'],
    },
    content: {
      howToSteps: [
        'Drop the image you want to resize and its original dimensions appear instantly.',
        'Enter width and height in px, cm, mm or inch — set the DPI (300 by default) when using physical units.',
        'Toggle the aspect-ratio lock as needed and download the resized image immediately.',
      ],
      specsTable: [
        { label: 'Units', value: 'Pixels, centimeters, millimeters, inches' },
        { label: 'DPI range', value: '72-1200 DPI (default 300 for print/forms)' },
        { label: 'Aspect ratio', value: 'Optional lock with automatic recompute' },
        { label: 'Output formats', value: 'Original format, JPEG or PNG' },
      ],
      features: [
        'Physical-unit resizing: 3.5 cm at 300 DPI becomes exactly 413 px wide',
        'Aspect-ratio lock recalculates the second dimension as you type',
        'High-quality Lanczos-style canvas resampling — no jagged edges',
        'Shows original vs. output dimensions and file size live',
        'Nothing uploaded: resizing happens on your device',
      ],
      faqs: [
        {
          question: 'How do centimeters or millimeters turn into pixels?',
          answer:
            'The tool converts physical size with the formula pixels = (millimeters / 25.4) x DPI. At 300 DPI, 1 cm equals about 118 px, which is the standard used for passport photos and exam forms.',
        },
        {
          question: 'What DPI should I use?',
          answer:
            'Use 300 DPI for anything printed or uploaded to government portals that scan images, and 72-96 DPI for web graphics. Higher DPI produces more pixels for the same physical size.',
        },
        {
          question: 'Will resizing stretch my photo?',
          answer:
            'Only if you turn the aspect-ratio lock off. With the lock on (default), changing one dimension updates the other so proportions stay correct.',
        },
        {
          question: 'Can I enlarge a small image?',
          answer:
            'Yes, the engine will upscale, but detail cannot be invented — expect softer edges when enlarging far beyond the original size.',
        },
      ],
    },
    relatedSlugs: ['compress-image', 'image-converter', 'passport-photo-maker', 'ssc-photo-signature-resizer', 'pan-card-photo-resizer', 'upsc-photo-resizer', 'compress-image-to-100kb'],
    priority: 0.8,
  },
  {
    slug: 'image-converter',
    name: 'Image Format Converter',
    shortDescription: 'Convert between JPG, PNG and WebP instantly — batch supported.',
    category: 'image',
    engineType: 'convert-image',
    icon: 'Repeat',
    defaultConfig: {},
    seo: {
      title: 'Convert Image to JPG, PNG or WebP Instantly',
      description:
        'Convert images between JPG, PNG and WebP right in your browser. Batch conversion, transparent-to-white flattening and instant downloads — no uploads.',
      h1: 'Convert Images Between JPG, PNG and WebP',
      subtitle: 'One-click format conversion with optional quality control — private, batch-ready and completely free.',
      keywords: ['image converter', 'jpg to png', 'png to jpg', 'webp converter', 'convert heic to jpg alternative', 'image format changer'],
    },
    content: {
      howToSteps: [
        'Drop one or many images — JPG, PNG, WebP and other browser-supported formats all work.',
        'Pick the output format: JPG, PNG or WebP, and set the quality for lossy formats.',
        'Download each converted file, or grab the whole batch in one go.',
      ],
      specsTable: [
        { label: 'Input formats', value: 'JPG, PNG, WebP, BMP, GIF (browser-decodable)' },
        { label: 'Output formats', value: 'JPG, PNG, WebP' },
        { label: 'Transparency', value: 'Flattened onto white for JPG; preserved in PNG/WebP' },
        { label: 'Quality control', value: '1-100 slider for JPG and WebP' },
      ],
      features: [
        'Instant client-side conversion — no server round-trip',
        'Batch mode converts dozens of files in one pass',
        'PNG transparency is preserved for PNG/WebP and flattened to white for JPG',
        'Quality slider with live file-size feedback',
        'Original pixel dimensions are never altered',
      ],
      faqs: [
        {
          question: 'Which format is smallest for photos?',
          answer:
            'WebP usually wins at equal quality, with JPEG a close second. PNG is lossless and best for screenshots, line art and images needing transparency.',
        },
        {
          question: 'Does converting PNG to JPG remove transparency?',
          answer:
            'JPEG has no alpha channel, so transparent areas are composited onto a clean white background — the standard approach for forms and portals.',
        },
        {
          question: 'Is there a file-size or quantity limit?',
          answer:
            'No artificial limit. Because processing is local, the practical ceiling is your device memory — thousands of normal photos work fine.',
        },
        {
          question: 'Can I convert HEIC iPhone photos?',
          answer:
            'Only if your browser natively decodes HEIC (Safari on recent Apple devices does). On other browsers, export to JPG from the Photos app first, then convert here.',
        },
      ],
    },
    relatedSlugs: ['compress-image', 'resize-image', 'image-to-pdf', 'compress-image-to-50kb', 'compress-image-to-100kb', 'pdf-to-jpg'],
    priority: 0.8,
  },
  {
    slug: 'passport-photo-maker',
    name: 'Passport Photo Maker',
    shortDescription: 'Crop to 3.5 x 4.5 cm, resize at 300 DPI and compress to 20-50 KB.',
    category: 'image',
    engineType: 'photo-preset',
    icon: 'User',
    defaultConfig: { preset: 'passport' },
    seo: {
      title: 'Passport Photo Maker — 3.5×4.5cm, 20–50KB',
      description:
        'Make passport-size photos online: interactive crop to 3.5 x 4.5 cm, 300 DPI output and 20-50 KB JPEG. 100% browser-based — your photo never uploads.',
      h1: 'Passport Photo Maker (3.5 x 4.5 cm, 20-50 KB)',
      subtitle: 'Interactive crop box locks to the passport aspect, then the engine resizes to 413 x 531 px at 300 DPI and compresses into range.',
      keywords: ['passport photo maker', 'passport size photo', '35x45mm photo', '413x531 px', 'visa photo resizer', 'passport photo 50kb'],
    },
    content: {
      howToSteps: [
        'Drop a selfie or portrait — face the camera with an even background for best results.',
        'Adjust the crop box in the editor; it is locked to the 35 x 45 mm passport aspect ratio.',
        'Confirm the crop and download a 413 x 531 px JPEG sized between 20 and 50 KB.',
      ],
      specsTable: [
        { label: 'Physical size', value: '3.5 x 4.5 cm (35 x 45 mm)' },
        { label: 'Pixel size at 300 DPI', value: '413 x 531 px' },
        { label: 'File size range', value: '20-50 KB (engine targets the middle of the range)' },
        { label: 'Format', value: 'JPEG on white background' },
      ],
      features: [
        'Crop box locked to the passport aspect — no guessing',
        '300 DPI output matches official scan requirements',
        'Automatic white-background flattening for transparent PNGs',
        'Size lands safely inside the 20-50 KB acceptance window',
        'Photo never leaves your device — safe for biometric data',
      ],
      faqs: [
        {
          question: 'Is 3.5 x 4.5 cm the right passport photo size everywhere?',
          answer:
            'It is the standard for Indian passports and most visa photos. US passports use 2 x 2 inches — resize with those values if needed. Always check the specific authority guideline before submitting.',
        },
        {
          question: 'Why is my file required to be 20-50 KB?',
          answer:
            'Government upload portals cap images so their systems stay fast. This tool aims at the middle of the window, keeping you safely inside it with the best possible quality.',
        },
        {
          question: 'Will the crop cut off my head?',
          answer:
            'No — you control the crop box yourself. Keep the crown of the head inside the frame with some margin above, as passport guidelines require.',
        },
        {
          question: 'Can I also make a signature file for the same form?',
          answer:
            'Yes — the SSC, PAN and UPSC resizers in the related tools below include signature modes with their own dimensions and size windows.',
        },
      ],
    },
    relatedSlugs: ['ssc-photo-signature-resizer', 'upsc-photo-resizer', 'pan-card-photo-resizer', 'resize-image', 'compress-image-to-50kb', 'image-to-pdf'],
    priority: 0.8,
  },
  {
    slug: 'compress-image-to-20kb',
    name: 'Compress Image to 20KB',
    shortDescription: 'Hit the strictest form-upload limit — exact 20KB output, quality searched automatically.',
    category: 'image',
    engineType: 'compress-image',
    icon: 'FileImage',
    defaultConfig: { targetKB: 20 },
    seo: {
      title: 'Compress Image to 20KB — Exact Size Online',
      description:
        'Compress any photo to exactly 20KB for forms, exams and portals. Binary-search engine keeps the best quality that fits. No upload, no watermark, free.',
      h1: 'Compress Image to 20KB',
      subtitle: 'The engine binary-searches quality and dimensions until the file lands at or just under 20 KB.',
      keywords: ['compress image to 20kb', '20kb photo', '20 kb size converter', 'photo 20kb jpg', 'resize photo to 20kb'],
    },
    content: {
      howToSteps: [
        'Drop the photo — 20KB is preselected as the target, no settings needed.',
        'Press Compress and watch the live progress; quality, then dimensions, adapt automatically.',
        'Download the 20KB JPEG and use the Continue With buttons to convert or resize further.',
      ],
      specsTable: [
        { label: 'Target size', value: '20 KB (output lands at or just under)' },
        { label: 'Output', value: 'JPEG (or WebP if you switch format)' },
        { label: 'Best source', value: 'Any photo up to 20 MP — huge sources are downscaled smartly' },
        { label: 'Typical output dimensions', value: '800-1400 px on the long edge, depending on content' },
      ],
      features: [
        '20KB preloaded — one click from drop to download',
        'Distinguishes text documents from photos to allocate quality intelligently',
        'Batch mode for multiple 20KB uploads at once',
        'Before/after comparison with percentage saved',
        'Completely private: compression runs in your browser tab',
      ],
      faqs: [
        {
          question: 'Why do portals demand images under 20KB?',
          answer:
            'Government and exam portals store millions of uploads, so they cap each image. A 20KB JPEG at sensible dimensions is still perfectly readable on screen and in print.',
        },
        {
          question: 'Will a 20KB photo look blurry?',
          answer:
            'At 20KB some fine detail is inevitably lost. The tool maximizes quality within the limit and prefers moderate downscaling over heavy artifacts, so results stay clean for ID-style photos.',
        },
        {
          question: 'Can I compress a signature to under 20KB too?',
          answer:
            'Yes — signatures compress even better. For exam-specific signature sizes use the SSC Photo & Signature Resizer, which targets 10-20 KB with the correct 4.0 x 2.0 cm box.',
        },
        {
          question: 'Is the 20KB target guaranteed?',
          answer:
            'The binary search stops once the file is at or just below 20KB; if the target is physically impossible (for example 20KB from a 50 MP raw scan), the tool reports the closest achievable size honestly.',
        },
      ],
    },
    relatedSlugs: ['compress-image-to-50kb', 'compress-image-to-100kb', 'compress-image', 'ssc-photo-signature-resizer', 'pan-card-photo-resizer', 'resize-image', 'image-to-pdf'],
    priority: 0.7,
  },
  {
    slug: 'compress-image-to-50kb',
    name: 'Compress Image to 50KB',
    shortDescription: 'The most common portal limit — exact 50KB output with maximum kept quality.',
    category: 'image',
    engineType: 'compress-image',
    icon: 'FileImage',
    defaultConfig: { targetKB: 50 },
    seo: {
      title: 'Compress Image to 50KB — JPG/PNG/WebP',
      description:
        'Shrink photos to exactly 50KB for online forms, visas and job applications. Smart quality search, instant preview, 100% browser-based and free.',
      h1: 'Compress Image to 50KB',
      subtitle: '50KB is preselected — drop your image and download a file that lands just under the limit.',
      keywords: ['compress image to 50kb', '50kb photo converter', 'photo 50kb jpg', 'resize image 50 kb', '50 kb image compressor'],
    },
    content: {
      howToSteps: [
        'Drop or select your image; the 50KB target is already set for you.',
        'Click Compress — the search loop finds the highest quality that still fits 50KB.',
        'Compare before/after sizes and download instantly.',
      ],
      specsTable: [
        { label: 'Target size', value: '50 KB (at or just under)' },
        { label: 'Output', value: 'JPEG default, WebP optional' },
        { label: 'Typical output dimensions', value: '1000-1600 px long edge for photos' },
        { label: 'Batch support', value: 'Yes — unlimited images' },
      ],
      features: [
        '50KB target preconfigured on arrival',
        'Keeps far more detail than naive quality sliders',
        'Works equally well for photos, scanned documents and signatures',
        'Percentage-saved badge and live size comparison',
        'Zero uploads — your image stays on your device',
      ],
      faqs: [
        {
          question: 'What is the best source size for a 50KB result?',
          answer:
            'Any size works, but sources between 1000 and 3000 px on the long edge give the cleanest 50KB output because minimal downscaling is needed.',
        },
        {
          question: 'Is 50KB enough for a passport-style photo?',
          answer:
            'Yes — the passport preset on this site targets 20-50 KB at 413 x 531 px, which is exactly what most application portals accept.',
        },
        {
          question: 'Can I choose PNG output at 50KB?',
          answer:
            'PNG is lossless and cannot hit small targets reliably. For 50KB targets use JPEG (or WebP); switch to the Image Converter tool when you need PNG.',
        },
        {
          question: 'Does it run on mobile?',
          answer:
            'Yes. The engine uses the browser Canvas API, so it works on Android and iOS browsers without installing anything.',
        },
      ],
    },
    relatedSlugs: ['compress-image-to-20kb', 'compress-image-to-100kb', 'passport-photo-maker', 'compress-image', 'resize-image', 'image-converter', 'jpg-to-pdf-under-100kb'],
    priority: 0.7,
  },
  {
    slug: 'compress-image-to-100kb',
    name: 'Compress Image to 100KB',
    shortDescription: 'Exact 100KB output — the sweet spot for form photos and documents.',
    category: 'image',
    engineType: 'compress-image',
    icon: 'FileImage',
    defaultConfig: { targetKB: 100 },
    seo: {
      title: 'Compress Image to 100KB Online — Keep Quality',
      description:
        'Compress images to exactly 100KB while keeping sharp detail. Perfect for exam photos and document scans. Private, instant and free in your browser.',
      h1: 'Compress Image to 100KB',
      subtitle: '100KB is preselected — ideal when portals allow a little more room for quality.',
      keywords: ['compress image to 100kb', '100kb photo', 'image compressor 100 kb', 'photo size 100kb', 'resize to 100kb'],
    },
    content: {
      howToSteps: [
        'Drop one or more images — 100KB is preloaded as the target size.',
        'Press Compress; the engine searches quality first and only rescales when needed.',
        'Download the result or continue with resize/convert tools without re-uploading.',
      ],
      specsTable: [
        { label: 'Target size', value: '100 KB (at or just under)' },
        { label: 'Output', value: 'JPEG or WebP' },
        { label: 'Typical output dimensions', value: '1200-2000 px long edge for photos' },
        { label: 'Batch support', value: 'Yes — process whole folders locally' },
      ],
      features: [
        '100KB target preconfigured — no typing needed',
        'Noticeably sharper than 50KB at equal dimensions',
        'Great for scanned certificates and stamped documents',
        'Live before/after size comparison with saved percentage',
        'Files processed entirely on-device',
      ],
      faqs: [
        {
          question: 'When should I pick 100KB instead of 50KB?',
          answer:
            'Choose 100KB when the portal allows it and the image contains fine text, stamps or faces — the extra bytes buy visibly better quality at the same dimensions.',
        },
        {
          question: 'Can this tool also produce 200KB or 500KB files?',
          answer:
            'Yes — pick the Custom target in the target chips and enter any KB value. The same binary-search engine handles every size.',
        },
        {
          question: 'Will EXIF orientation be respected?',
          answer:
            'Yes. Images are decoded with orientation applied, so iPhone photos come out upright and stripped of bulky EXIF metadata.',
        },
        {
          question: 'Is there a watermark or sign-up?',
          answer:
            'Never. The tool is free, watermark-free and requires no account — everything runs locally in your browser.',
        },
      ],
    },
    relatedSlugs: ['compress-image-to-50kb', 'compress-image-to-20kb', 'compress-image', 'compress-pdf-to-100kb', 'resize-image', 'image-to-pdf', 'image-converter'],
    priority: 0.7,
  },
  {
    slug: 'ssc-photo-signature-resizer',
    name: 'SSC Photo & Signature Resizer',
    shortDescription: 'SSC photo 3.5 x 4.5 cm (20-50KB) and signature 4.0 x 2.0 cm (10-20KB) in one tool.',
    category: 'image',
    engineType: 'photo-preset',
    icon: 'School',
    defaultConfig: { preset: 'ssc' },
    seo: {
      title: 'SSC Photo & Signature Resizer (10–50KB)',
      description:
        'Resize SSC form photos and signatures: 3.5 x 4.5 cm photo at 20-50 KB and 4.0 x 2.0 cm signature at 10-20 KB. Crop and compress — no upload.',
      h1: 'SSC Photo & Signature Resizer',
      subtitle: 'One tool for both files SSC forms ask for — photo 3.5 x 4.5 cm and signature 4.0 x 2.0 cm, both size-compliant.',
      keywords: ['ssc photo resizer', 'ssc signature resize', 'ssc photo 20kb', 'ssc signature 10kb', 'ssc gd photo size', 'ssc exam photo upload'],
    },
    content: {
      howToSteps: [
        'Pick Photo or Signature mode — each mode locks its own dimensions and KB window.',
        'Drop your file; for photos, adjust the crop box locked to the 35 x 45 mm aspect.',
        'Download a JPEG that matches SSC requirements and fits the size window exactly.',
      ],
      specsTable: [
        { label: 'Photo size', value: '3.5 x 4.5 cm — 413 x 531 px at 300 DPI' },
        { label: 'Photo file size', value: '20-50 KB JPEG (targets ~35 KB)' },
        { label: 'Signature size', value: '4.0 x 2.0 cm — 472 x 236 px at 300 DPI' },
        { label: 'Signature file size', value: '10-20 KB JPEG (targets ~15 KB)' },
      ],
      features: [
        'Photo and signature modes with one-click switching',
        'Signature mode auto-trims white margins around your pen strokes',
        'Crop box locked to the official aspect ratio',
        'Output lands inside the acceptance window every time',
        'Runs fully offline in the browser — safe for personal documents',
      ],
      faqs: [
        {
          question: 'What size photo does SSC require?',
          answer:
            'SSC online applications ask for a 3.5 x 4.5 cm photograph between 20 and 50 KB in JPG format. This tool resizes to 413 x 531 px at 300 DPI and compresses into that window.',
        },
        {
          question: 'What are the signature requirements for SSC forms?',
          answer:
            'A 4.0 x 2.0 cm signature sized 10-20 KB in JPG. Sign with a black pen on white paper, photograph or scan it, and the signature mode handles trimming and compression.',
        },
        {
          question: 'Why is my signature file bigger than 20KB even after scanning at low DPI?',
          answer:
            'Scanner apps often save noisy JPEGs with EXIF bloat. This engine re-encodes cleanly, strips metadata and binary-searches quality until the file fits under 20 KB.',
        },
        {
          question: 'Can I use the same files for other exams?',
          answer:
            'Most exams reuse the 3.5 x 4.5 cm photo. For boards with different specs (UPSC, PAN) use their dedicated presets so dimensions match exactly.',
        },
      ],
    },
    relatedSlugs: ['upsc-photo-resizer', 'pan-card-photo-resizer', 'passport-photo-maker', 'compress-image-to-20kb', 'compress-image-to-50kb', 'resize-image', 'compress-image'],
    priority: 0.7,
  },
  {
    slug: 'pan-card-photo-resizer',
    name: 'PAN Card Photo Resizer',
    shortDescription: 'PAN photo 2.5 x 3.5 cm at 200 DPI and signature 2 x 4.5 cm, both under 50KB.',
    category: 'image',
    engineType: 'photo-preset',
    icon: 'CreditCard',
    defaultConfig: { preset: 'pan' },
    seo: {
      title: 'PAN Card Photo & Signature Resizer — 200 DPI',
      description:
        'Prepare PAN card images: 2.5 x 3.5 cm photo at 200 DPI and 2 x 4.5 cm signature, each under 50 KB. Browser-based crop and compression — no uploads.',
      h1: 'PAN Card Photo & Signature Resizer (200 DPI)',
      subtitle: 'Purpose-built for NSDL/Protean e-KYC uploads — photo 2.5 x 3.5 cm at 200 DPI, signature 2 x 4.5 cm, both below 50 KB.',
      keywords: ['pan card photo resizer', 'pan photo 200 dpi', 'pan signature size', 'pan card photo 3.5x2.5', 'pan e-kyc image upload'],
    },
    content: {
      howToSteps: [
        'Choose Photo or Signature mode depending on which file the form is asking for.',
        'Drop the image and crop inside the locked box (photo 2.5 x 3.5 cm aspect, signature 2 x 4.5 cm).',
        'Download a 200 DPI JPEG under 50 KB, ready for the PAN application form.',
      ],
      specsTable: [
        { label: 'Photo size', value: '2.5 x 3.5 cm — 197 x 276 px at 200 DPI' },
        { label: 'Photo file size', value: 'Below 50 KB (targets ~30 KB)' },
        { label: 'Signature size', value: '2 x 4.5 cm — 157 x 354 px at 200 DPI' },
        { label: 'Signature file size', value: 'Below 50 KB' },
        { label: 'DPI', value: '200 DPI as specified by the e-KYC guidelines' },
      ],
      features: [
        '200 DPI preset matches PAN e-KYC expectations exactly',
        'Photo mode auto-flattens the background to white',
        'Signature mode trims empty margins for a crisp, centered stroke',
        'Both outputs stay under the 50 KB ceiling',
        'Private by design — documents never touch a server',
      ],
      faqs: [
        {
          question: 'What photo size does the PAN card application require?',
          answer:
            'The PAN e-KYC flow expects a 2.5 x 3.5 cm photograph at 200 DPI (197 x 276 px) under 50 KB, plus a 2 x 4.5 cm signature also under 50 KB. Verify against the latest NSDL/Protean instructions.',
        },
        {
          question: 'Why does PAN use 200 DPI instead of 300?',
          answer:
            'The e-KYC upload guidelines specify 200 DPI for both photo and signature. Resizing at the correct DPI avoids rejection for wrong pixel dimensions.',
        },
        {
          question: 'My signature photo is on grey paper — will it pass?',
          answer:
            'Use good contrast: black ink on white paper. The engine trims margins but does not whiten grey backgrounds; photographing against bright, even light helps.',
        },
        {
          question: 'Can I upload the result directly to the NSDL portal?',
          answer:
            'Yes — the output is a standard JPEG with correct dimensions and size, accepted by the portal upload fields.',
        },
      ],
    },
    relatedSlugs: ['ssc-photo-signature-resizer', 'upsc-photo-resizer', 'passport-photo-maker', 'compress-image-to-50kb', 'resize-image', 'compress-image', 'image-converter'],
    priority: 0.7,
  },
  {
    slug: 'upsc-photo-resizer',
    name: 'UPSC Photo Resizer',
    shortDescription: 'UPSC photo 350 x 450 px and signature 350 x 150 px, 20-300 KB each.',
    category: 'image',
    engineType: 'photo-preset',
    icon: 'GraduationCap',
    defaultConfig: { preset: 'upsc' },
    seo: {
      title: 'UPSC Photo & Signature Resizer — 350×450px',
      description:
        'Resize images to UPSC specs: 350 x 450 px photo and 350 x 150 px signature, 20-300 KB. Crop, compress, download — entirely in your browser.',
      h1: 'UPSC Photo & Signature Resizer',
      subtitle: 'Pixel-exact presets for the UPSC online module — photo 350 x 450 px, signature 350 x 150 px, both within 20-300 KB.',
      keywords: ['upsc photo resizer', 'upsc signature resize', 'upsc photo 350x450', 'upsc signature 350x150', 'upsc ias photo size', 'upsc online application photo'],
    },
    content: {
      howToSteps: [
        'Switch between Photo (350 x 450 px) and Signature (350 x 150 px) modes.',
        'Drop your file and fine-tune the crop box; the aspect is locked to the official ratio.',
        'Download JPEGs sized between 20 and 300 KB, ready for the UPSC application module.',
      ],
      specsTable: [
        { label: 'Photo pixels', value: '350 x 450 px (as specified by UPSC)' },
        { label: 'Signature pixels', value: '350 x 150 px' },
        { label: 'File size (both)', value: '20-300 KB JPEG' },
        { label: 'Note', value: 'Always cross-check the current UPSC notification before uploading' },
      ],
      features: [
        'Pixel-exact UPSC dimensions — no DPI guesswork needed',
        'Photo and signature modes in a single tool',
        'Signature auto-trim centers your stroke in the wide frame',
        'Compression targets the middle of the 20-300 KB window',
        'Your identity documents stay on your device, always',
      ],
      faqs: [
        {
          question: 'What are the current UPSC photo dimensions?',
          answer:
            'The UPSC online application module has asked for a 350 x 450 px photograph and a 350 x 150 px signature, each 20-300 KB. Requirements change occasionally — confirm in the latest notification.',
        },
        {
          question: 'Should the photo be in colour?',
          answer:
            'Colour is recommended and widely accepted. Avoid heavy filters; a plain, light background with even lighting works best.',
        },
        {
          question: 'Why do my uploads get rejected at exactly 350 px wide?',
          answer:
            'The UPSC module checks dimensions strictly. Photos taken with phone cameras are usually thousands of pixels wide — this preset downsamples to exactly 350 x 450 px so the check passes.',
        },
        {
          question: 'Can I reuse the same signature for DAF uploads?',
          answer:
            'Yes — the 350 x 150 px signature produced here satisfies the standard UPSC signature field across application stages. Keep the file safe for re-use.',
        },
      ],
    },
    relatedSlugs: ['ssc-photo-signature-resizer', 'passport-photo-maker', 'pan-card-photo-resizer', 'compress-image-to-100kb', 'resize-image', 'compress-image', 'image-to-pdf'],
    priority: 0.7,
  },
  {
    slug: 'compress-pdf',
    name: 'Compress PDF',
    shortDescription: 'Reduce any PDF to an exact KB target via page rasterization and quality search.',
    category: 'pdf',
    engineType: 'compress-pdf',
    icon: 'FileText',
    defaultConfig: {},
    seo: {
      title: 'Compress PDF Online — Hit an Exact KB Target',
      description:
        'Compress PDFs to 100KB, 200KB, 500KB or any custom size. Pages are rasterized and quality-searched locally in your browser — no upload, no queue, free.',
      h1: 'Compress PDF to an Exact Size',
      subtitle: 'Pick a KB target and the engine rasterizes pages with a quality search until the PDF fits.',
      keywords: ['compress pdf', 'reduce pdf size', 'pdf compressor', 'pdf size reducer', 'compress pdf to kb', 'shrink pdf'],
    },
    content: {
      howToSteps: [
        'Drop the PDF — page count and current size appear immediately, entirely client-side.',
        'Choose the target size (100KB, 200KB, 500KB, 1MB or custom).',
        'Press Compress; pages are rendered, quality-searched and rebuilt. Download when the progress bar finishes.',
      ],
      specsTable: [
        { label: 'Method', value: 'Pages rasterized via pdf.js, rebuilt as JPEG pages' },
        { label: 'Size targeting', value: 'Binary search on JPEG quality, then render scale' },
        { label: 'Typical result', value: 'Exact-size compliance for scan- and text-style PDFs' },
        { label: 'Privacy', value: 'Zero upload — processing happens in your tab' },
      ],
      features: [
        'Exact KB targets with an honest report of the achieved size',
        'Clear indicator when output is rasterized for exact size',
        'Original page dimensions preserved (A4 stays A4)',
        'Works on scanned documents, forms and image-heavy PDFs',
        'No page limits, no watermark, no server round-trip',
      ],
      faqs: [
        {
          question: 'Why does compression rasterize pages?',
          answer:
            'Text-heavy PDFs contain structured objects that cannot be squeezed reliably. Rendering pages to images and re-encoding them with a binary search is the dependable way to guarantee an exact file size — the tool flags it clearly in the result panel.',
        },
        {
          question: 'Will my PDF stay searchable after compression?',
          answer:
            'Rasterized output becomes an image-based PDF, so text selection is lost while the printed appearance is preserved. If a file is already under your target, the tool keeps the original untouched instead.',
        },
        {
          question: 'How small can a PDF get?',
          answer:
            'Scanned A4 pages reach 50-150 KB per page comfortably at readable quality; the engine progressively reduces render scale for aggressive targets like 100KB totals.',
        },
        {
          question: 'Is my document uploaded anywhere?',
          answer:
            'Never. The PDF is read with pdf.js inside your browser, compressed on canvas and rebuilt with local libraries — you could disconnect from the internet after loading the page.',
        },
      ],
    },
    relatedSlugs: ['compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'compress-pdf-to-500kb', 'merge-pdf', 'split-pdf', 'image-to-pdf', 'pdf-to-jpg'],
    priority: 0.8,
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    shortDescription: 'Combine multiple PDFs with drag-and-drop reordering — order preserved exactly.',
    category: 'pdf',
    engineType: 'merge-pdf',
    icon: 'Merge',
    defaultConfig: {},
    seo: {
      title: 'Merge PDF Files Online — Free, No Upload',
      description:
        'Combine any number of PDFs into one document with drag-and-drop ordering. Merged locally with pdf-lib — files never leave your device. Free and instant.',
      h1: 'Merge PDF Files Online',
      subtitle: 'Drag to reorder, then merge everything into a single PDF — processed locally, downloaded instantly.',
      keywords: ['merge pdf', 'combine pdf', 'join pdf files', 'pdf merger', 'merge pdf online free', 'combine pdf files'],
    },
    content: {
      howToSteps: [
        'Drop two or more PDFs (or select them) — each appears as a movable card.',
        'Reorder by dragging cards or using the arrow buttons until the sequence is right.',
        'Press Merge and download the combined document — page order and count are preserved.',
      ],
      specsTable: [
        { label: 'Input limit', value: 'Unlimited PDFs, merged sequentially' },
        { label: 'Page order', value: 'Fully preserved with drag-and-drop control' },
        { label: 'Engine', value: 'pdf-lib page copying (lossless, no re-render)' },
        { label: 'Output', value: 'Single PDF with combined page count' },
      ],
      features: [
        'True drag-and-drop reordering plus accessible arrow buttons',
        'Lossless page copying — original quality untouched',
        'Per-file page counts shown before merging',
        'Remove or re-add files at any point',
        'Merging happens in memory; nothing is uploaded',
      ],
      faqs: [
        {
          question: 'Does merging reduce quality?',
          answer:
            'No. Pages are copied byte-exact with pdf-lib, so fonts, vectors and images are preserved — merging never re-renders anything.',
        },
        {
          question: 'Can I merge password-protected PDFs?',
          answer:
            'Files with an owner password but no open password usually merge fine. Fully encrypted files must be unlocked first, since the tool never sees the password.',
        },
        {
          question: 'Is there a file count or size limit?',
          answer:
            'No artificial limits. Because everything runs locally, the ceiling is your device memory — hundreds of typical documents are fine.',
        },
        {
          question: 'Can I reorder files after adding them?',
          answer:
            'Yes — drag cards to new positions or use the up/down arrows, then merge when the order looks right.',
        },
      ],
    },
    relatedSlugs: ['split-pdf', 'compress-pdf', 'compress-pdf-to-200kb', 'image-to-pdf', 'pdf-to-jpg', 'compress-pdf-to-100kb', 'jpg-to-pdf-under-100kb'],
    priority: 0.8,
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    shortDescription: 'Visual page thumbnails, select pages or ranges like 1-3, 5 and extract.',
    category: 'pdf',
    engineType: 'split-pdf',
    icon: 'Scissors',
    defaultConfig: {},
    seo: {
      title: 'Split PDF & Extract Pages — Visual Picker',
      description:
        'Split PDFs by picking thumbnails or typing ranges like 1-3, 5. Pages render locally via pdf.js, extraction is lossless via pdf-lib. Free, private, instant.',
      h1: 'Split PDF & Extract Pages',
      subtitle: 'See every page as a thumbnail, tick what you need and export a clean new PDF in seconds.',
      keywords: ['split pdf', 'extract pdf pages', 'pdf page remover', 'separate pdf', 'pdf splitter', 'extract pages from pdf'],
    },
    content: {
      howToSteps: [
        'Drop the PDF — every page renders as a clickable thumbnail locally.',
        'Tick pages visually or type a range like 1-3, 5; the selection counter updates live.',
        'Press Extract to download a new PDF containing only the chosen pages, in order.',
      ],
      specsTable: [
        { label: 'Selection modes', value: 'Thumbnail click, checkbox, or range syntax 1-3, 5' },
        { label: 'Preview', value: 'pdf.js thumbnails rendered on-device' },
        { label: 'Extraction', value: 'Lossless page copy via pdf-lib' },
        { label: 'Output naming', value: 'Original name + -extract suffix' },
      ],
      features: [
        'Visual page picker — no more guessing page numbers',
        'Range syntax supports mixed selections like 1-3, 5, 8-10',
        'Select all / clear buttons for long documents',
        'Lossless extraction keeps original page quality',
        'Thumbnails never upload your document anywhere',
      ],
      faqs: [
        {
          question: 'How do I select non-consecutive pages?',
          answer:
            'Type a comma-separated range in the range field, for example 1-3, 5, 9. Ranges and single pages can be mixed, and clicking thumbnails toggles the same selection.',
        },
        {
          question: 'Does extracting re-compress pages?',
          answer:
            'No — pages are copied as-is with pdf-lib, so the extracted PDF keeps the original quality exactly.',
        },
        {
          question: 'Can I split a PDF into single pages?',
          answer:
            'Yes. Use the PDF to JPG tool for images, or select one page at a time here to produce single-page PDFs. For splitting into many files, repeat the extract per page.',
        },
        {
          question: 'Are scanned documents supported?',
          answer:
            'Yes — pdf.js renders scans for previews and pdf-lib copies them losslessly regardless of content type.',
        },
      ],
    },
    relatedSlugs: ['merge-pdf', 'compress-pdf', 'pdf-to-jpg', 'compress-pdf-to-100kb', 'image-to-pdf', 'compress-pdf-to-500kb', 'flipkart-label-cropper'],
    priority: 0.8,
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    shortDescription: 'Combine JPG/PNG images into one PDF — A4 pages or fit-to-image sizing.',
    category: 'pdf',
    engineType: 'image-to-pdf',
    icon: 'Images',
    defaultConfig: {},
    seo: {
      title: 'Image to PDF — Combine JPG/PNG into One PDF',
      description:
        'Turn multiple JPG or PNG images into a single PDF with A4 or fit-to-image pages. Optional KB limit. 100% client-side — images never leave your device.',
      h1: 'Image to PDF Converter',
      subtitle: 'Bundle photos, scans and screenshots into one PDF — choose A4 margins or exact-fit pages.',
      keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'photo to pdf converter', 'combine images into pdf', 'jpeg to pdf'],
    },
    content: {
      howToSteps: [
        'Drop or select images in the order you want them to appear (one page per image).',
        'Choose A4 with margins or Fit to Image for borderless pages, plus an optional KB limit.',
        'Press Convert and download the finished PDF — generated entirely in your browser.',
      ],
      specsTable: [
        { label: 'Input images', value: 'JPG, PNG, WebP — one PDF page per image' },
        { label: 'Page sizing', value: 'A4 portrait/landscape (auto) or exact image size' },
        { label: 'Optional limit', value: 'Compress output under a KB target when needed' },
        { label: 'Order', value: 'Files appear in the order selected' },
      ],
      features: [
        'A4 pages auto-rotate to match each image orientation',
        'Fit-to-image mode produces borderless, print-shop style pages',
        'Optional exact-KB compression for strict upload limits',
        'Transparent PNGs are flattened onto clean white pages',
        'Nothing uploaded — conversion runs on-device',
      ],
      faqs: [
        {
          question: 'How many images can one PDF hold?',
          answer:
            'As many as you select — each image becomes one page. Very large batches may take a little longer since rendering is local, but there is no server limit.',
        },
        {
          question: 'A4 or fit-to-image: which should I pick?',
          answer:
            'Pick A4 for documents you will print on standard paper and Fit to Image when exact dimensions matter, such as photo books or receipt bundles.',
        },
        {
          question: 'Can I make the result smaller than 100KB?',
          answer:
            'Yes — enable the KB limit option (also available on the dedicated JPG to PDF under 100KB page) and the engine rasterizes pages with a quality search to fit.',
        },
        {
          question: 'Will image quality change?',
          answer:
            'Pages are re-encoded as high-quality JPEG inside the PDF. With no KB limit, quality stays visually identical to the source.',
        },
      ],
    },
    relatedSlugs: ['jpg-to-pdf-under-100kb', 'pdf-to-jpg', 'compress-pdf', 'merge-pdf', 'image-converter', 'compress-image', 'compress-image-to-100kb'],
    priority: 0.8,
  },
  {
    slug: 'pdf-to-jpg',
    name: 'PDF to JPG',
    shortDescription: 'Export PDF pages as high-res JPGs — download individually or as a ZIP.',
    category: 'pdf',
    engineType: 'pdf-to-jpg',
    icon: 'Image',
    defaultConfig: {},
    seo: {
      title: 'PDF to JPG — High-Res Pages, ZIP Download',
      description:
        'Convert PDF pages to high-resolution JPG images at 72/150/300 DPI. Download pages individually or as one ZIP. Renders locally — your PDF stays private.',
      h1: 'PDF to JPG Converter',
      subtitle: 'Pick your DPI, tick the pages you need and export crisp JPGs — individually or zipped.',
      keywords: ['pdf to jpg', 'pdf to image', 'pdf to jpeg', 'convert pdf pages to jpg', 'pdf to jpg 300 dpi', 'pdf to png alternative'],
    },
    content: {
      howToSteps: [
        'Drop the PDF — thumbnails render instantly so you can see every page.',
        'Choose the output DPI (150 is a good default; 300 for print) and tick the pages to export.',
        'Press Convert, then download individual JPGs or grab everything as a single ZIP.',
      ],
      specsTable: [
        { label: 'DPI options', value: '72 (screen), 150 (default), 300 (print)' },
        { label: 'Page selection', value: 'All pages or visual tick-box selection' },
        { label: 'Output', value: 'One JPG per page + optional ZIP bundle' },
        { label: 'Engine', value: 'pdf.js canvas rendering at chosen DPI' },
      ],
      features: [
        '300 DPI export suitable for printing full pages',
        'ZIP bundle saves dozens of clicks on long documents',
        'Visual page selection — export only what you need',
        'Filename pattern keeps page numbers sortable',
        'Renders entirely on-device; your PDF never uploads',
      ],
      faqs: [
        {
          question: 'Which DPI should I choose?',
          answer:
            '150 DPI is great for screens and email; choose 300 DPI when pages will be printed. Higher DPI means larger files and slower rendering.',
        },
        {
          question: 'Why not PNG for text-heavy pages?',
          answer:
            'JPG at high quality is smaller and looks identical for scans and photos. For pixel-perfect text you can use the PNG-capable Image Converter on the exported JPGs.',
        },
        {
          question: 'How do I get one ZIP instead of many downloads?',
          answer:
            'After conversion, click Download All as ZIP — JSZip bundles every page locally, again without any upload.',
        },
        {
          question: 'Does it work with huge PDFs?',
          answer:
            'Yes, rendering is sequential page-by-page. For very long documents, exporting selected pages is faster than all pages.',
        },
      ],
    },
    relatedSlugs: ['image-to-pdf', 'split-pdf', 'compress-pdf', 'merge-pdf', 'image-converter', 'compress-image-to-100kb', 'jpg-to-pdf-under-100kb'],
    priority: 0.8,
  },
  {
    slug: 'compress-pdf-to-100kb',
    name: 'Compress PDF to 100KB',
    shortDescription: '100KB is preloaded — exact-size output for strict portal uploads.',
    category: 'pdf',
    engineType: 'compress-pdf',
    icon: 'FileDigit',
    defaultConfig: { targetKB: 100 },
    seo: {
      title: 'Compress PDF to 100KB — Exact Size, In-Browser',
      description:
        'Compress any PDF to under 100KB for strict upload forms. Quality-searched page rasterization runs locally — no upload, no watermark, completely free.',
      h1: 'Compress PDF to 100KB',
      subtitle: 'The 100KB target is preloaded — drop your PDF and download a file that lands just under the limit.',
      keywords: ['compress pdf to 100kb', 'pdf 100kb converter', 'reduce pdf to 100kb', 'pdf under 100kb', '100 kb pdf compressor'],
    },
    content: {
      howToSteps: [
        'Drop your PDF — 100KB is already selected as the target.',
        'Press Compress; each page is rendered and quality-searched until the total fits 100KB.',
        'Download the result, with a clear report of the achieved size and settings used.',
      ],
      specsTable: [
        { label: 'Target size', value: '100 KB (at or just under)' },
        { label: 'Best for', value: '1-6 page documents; longer PDFs scale down progressively' },
        { label: 'Method', value: 'Binary search on JPEG quality, then render scale' },
        { label: 'Privacy', value: '100% local processing in your browser' },
      ],
      features: [
        '100KB target preconfigured on arrival',
        'Rasterized-for-exact-size indicator when re-encoding is applied',
        'Progressive scale reduction keeps pages readable at aggressive targets',
        'Fast path: PDFs already under 100KB stay untouched',
        'No queue, no email, no cost',
      ],
      faqs: [
        {
          question: 'Can a large PDF really fit 100KB?',
          answer:
            'Yes, at a cost: the engine progressively reduces render resolution, so a 20-page file becomes page-per-5KB images. For multi-page documents, splitting first and compressing sections gives better quality.',
        },
        {
          question: 'Will text stay selectable?',
          answer:
            'Once rasterization is applied, text becomes part of the image and is no longer selectable — printed output still looks right. Files already under 100KB pass through unchanged.',
        },
        {
          question: 'Why do exam portals demand 100KB PDFs?',
          answer:
            'Portals cap uploads to keep storage and bandwidth predictable. This tool guarantees compliance by construction — it stops only when the file fits.',
        },
        {
          question: 'How is this different from generic compressors?',
          answer:
            'Most tools shrink by a percentage and hope for the best. This one binary-searches quality and scale until the exact target is met, and reports honestly when a target is impossible.',
        },
      ],
    },
    relatedSlugs: ['compress-pdf-to-200kb', 'compress-pdf-to-500kb', 'compress-pdf', 'split-pdf', 'jpg-to-pdf-under-100kb', 'merge-pdf', 'image-to-pdf'],
    priority: 0.7,
  },
  {
    slug: 'compress-pdf-to-200kb',
    name: 'Compress PDF to 200KB',
    shortDescription: '200KB target preloaded — the sweet spot for one-page scans and certificates.',
    category: 'pdf',
    engineType: 'compress-pdf',
    icon: 'FileDigit',
    defaultConfig: { targetKB: 200 },
    seo: {
      title: 'Compress PDF to 200KB — Free & Private',
      description:
        'Shrink PDFs to exactly 200KB for forms and uploads. Quality-first rasterization search keeps documents readable. Runs fully in your browser, free.',
      h1: 'Compress PDF to 200KB',
      subtitle: '200KB is preselected — ideal for single-page scans, marksheets and certificates.',
      keywords: ['compress pdf to 200kb', 'pdf 200kb', 'reduce pdf size 200kb', '200 kb pdf converter', 'pdf compressor 200kb'],
    },
    content: {
      howToSteps: [
        'Drop the PDF — the 200KB target is preloaded, so no configuration is needed.',
        'Start compression and watch per-page progress; quality adapts automatically.',
        'Download the 200KB-compliant PDF with a full before/after report.',
      ],
      specsTable: [
        { label: 'Target size', value: '200 KB (at or just under)' },
        { label: 'Best for', value: '1-10 page documents and scanned certificates' },
        { label: 'Method', value: 'Quality binary search + adaptive render scale' },
        { label: 'Output', value: 'JPEG-page PDF at original page dimensions' },
      ],
      features: [
        '200KB target preconfigured — zero setup',
        'Noticeably better quality headroom than 100KB for scans',
        'Achieved-size report with compression stats',
        'Originals already under 200KB are passed through untouched',
        'Processed locally — nothing is uploaded, ever',
      ],
      faqs: [
        {
          question: 'What quality can I expect at 200KB?',
          answer:
            'A single A4 page reaches roughly 150 DPI effective resolution — crisp enough for reading, printing and portal preview. More pages means each page gets fewer bytes.',
        },
        {
          question: 'Is 200KB enough for a signed document scan?',
          answer:
            'Yes for one or two pages. Signatures remain legible because the engine prioritizes mid-tones where ink strokes live.',
        },
        {
          question: 'Can I compress several PDFs at once?',
          answer:
            'Yes — drop multiple files and each is compressed to the target sequentially, with a separate download for every one.',
        },
        {
          question: 'Does the page size change?',
          answer:
            'No. Page dimensions in points are preserved exactly, so A4 remains A4 even after rasterization.',
        },
      ],
    },
    relatedSlugs: ['compress-pdf-to-100kb', 'compress-pdf-to-500kb', 'compress-pdf', 'merge-pdf', 'split-pdf', 'image-to-pdf', 'pdf-to-jpg'],
    priority: 0.7,
  },
  {
    slug: 'compress-pdf-to-500kb',
    name: 'Compress PDF to 500KB',
    shortDescription: '500KB target preloaded — keeps scans sharp while fitting portal caps.',
    category: 'pdf',
    engineType: 'compress-pdf',
    icon: 'FileDigit',
    defaultConfig: { targetKB: 500 },
    seo: {
      title: 'Compress PDF to 500KB — Quality Preserved',
      description:
        'Reduce PDFs to under 500KB while keeping scans sharp. Binary-search compression runs in your browser — no uploads, no queues, free forever.',
      h1: 'Compress PDF to 500KB',
      subtitle: '500KB is preselected — enough headroom for multi-page scans to stay crisp.',
      keywords: ['compress pdf to 500kb', 'pdf 500kb', 'reduce pdf to 500kb', '500 kb pdf', 'pdf size 500kb converter'],
    },
    content: {
      howToSteps: [
        'Drop one or more PDFs; 500KB is already chosen as the target.',
        'Press Compress — pages are rasterized and quality-searched until the file fits.',
        'Download instantly and continue with merge or split without re-uploading.',
      ],
      specsTable: [
        { label: 'Target size', value: '500 KB (at or just under)' },
        { label: 'Best for', value: '2-20 page documents, assignments, scanned forms' },
        { label: 'Method', value: 'Progressive quality search, high initial DPI' },
        { label: 'Privacy', value: 'Local-only processing — zero uploads' },
      ],
      features: [
        '500KB target preconfigured on page load',
        'High initial render scale keeps text edges sharp',
        'Per-file results in batch mode',
        'Continue With buttons pass the output to merge or split instantly',
        'No sign-up, no watermark, no waiting queues',
      ],
      faqs: [
        {
          question: 'How good does a 500KB scan look?',
          answer:
            'Very usable: typical A4 scans land around 200 DPI effective, which keeps small print readable. The tool maximizes quality inside the limit automatically.',
        },
        {
          question: 'Can I hit 1MB or 2MB targets instead?',
          answer:
            'Yes — switch to the general Compress PDF tool and choose a custom KB target; the same engine handles any size.',
        },
        {
          question: 'Why is rasterization used at all?',
          answer:
            'Guaranteeing an exact size requires re-encoding page content with a measurable knob (JPEG quality), which means rasterizing. The alternative — object stripping — cannot promise a size.',
        },
        {
          question: 'Is the original file modified?',
          answer:
            'Never. Your source file is only read into browser memory; the compressed copy is a brand-new download.',
        },
      ],
    },
    relatedSlugs: ['compress-pdf-to-200kb', 'compress-pdf-to-100kb', 'compress-pdf', 'split-pdf', 'merge-pdf', 'compress-image-to-100kb', 'image-to-pdf'],
    priority: 0.7,
  },
  {
    slug: 'jpg-to-pdf-under-100kb',
    name: 'JPG to PDF Under 100KB',
    shortDescription: 'Combine JPGs into one PDF that stays under 100KB — limit enforced automatically.',
    category: 'pdf',
    engineType: 'image-to-pdf',
    icon: 'Images',
    defaultConfig: { targetKB: 100, pageSize: 'a4' },
    seo: {
      title: 'JPG to PDF Under 100KB — Compressed Converter',
      description:
        'Convert JPG images to a single PDF guaranteed under 100KB. Quality-searched compression runs locally in your browser — free, private, no sign-up.',
      h1: 'JPG to PDF Under 100KB',
      subtitle: 'Drop your images, get one A4 PDF that is quality-searched until it fits below 100KB.',
      keywords: ['jpg to pdf under 100kb', 'jpeg to pdf 100kb', 'image to pdf compressed', 'jpg to pdf converter', 'photos to pdf small size'],
    },
    content: {
      howToSteps: [
        'Drop one or more JPGs (PNG and WebP also work) — they become PDF pages in order.',
        'The 100KB limit is preloaded; adjust page size to A4 or fit-to-image if you like.',
        'Press Convert — the PDF is built, measured and re-encoded until it fits under 100KB.',
      ],
      specsTable: [
        { label: 'Target size', value: '100 KB (at or just under), preloaded' },
        { label: 'Page size', value: 'A4 with margins (default) or exact image fit' },
        { label: 'Input formats', value: 'JPG, JPEG, PNG, WebP' },
        { label: 'Method', value: 'PDF built with jsPDF, then KB-targeted rasterization' },
      ],
      features: [
        'Guaranteed compliance: the loop only stops when the PDF fits',
        'Multi-image support — one PDF page per image',
        'A4 auto-orientation matches portrait and landscape photos',
        'Rasterized-for-exact-size indicator keeps the process transparent',
        'Everything happens on-device; images never upload',
      ],
      faqs: [
        {
          question: 'How are JPGs squeezed below 100KB?',
          answer:
            'After assembling the PDF, every page is rendered to canvas and re-encoded with a binary search on JPEG quality (then scale) until the whole file measures under 100KB.',
        },
        {
          question: 'How many images fit under 100KB?',
          answer:
            'Comfortably two to four typical photos; beyond that each page gets progressively fewer bytes. For more images, choose a higher limit on the general Image to PDF tool.',
        },
        {
          question: 'Can I keep the original image quality instead?',
          answer:
            'Yes — turn the KB limit off and the PDF is assembled at high quality with no size constraint.',
        },
        {
          question: 'Will this pass a portal that checks PDF size?',
          answer:
            'Yes — the output is measured in the browser before you download, so the file you upload is the file that passed.',
        },
      ],
    },
    relatedSlugs: ['image-to-pdf', 'compress-pdf-to-100kb', 'pdf-to-jpg', 'compress-image-to-100kb', 'compress-pdf', 'merge-pdf', 'image-converter'],
    priority: 0.7,
  },
  {
    slug: 'flipkart-label-cropper',
    name: 'Flipkart Label Cropper',
    shortDescription: 'Auto-crop Flipkart shipping labels to 4 x 6 inch thermal printer size.',
    category: 'pdf',
    engineType: 'label-cropper',
    icon: 'Truck',
    defaultConfig: { preset: 'flipkart' },
    seo: {
      title: 'Flipkart Label Cropper — 4×6 Thermal Size',
      description:
        'Auto-crop Flipkart shipping label PDFs to 4 x 6 inch thermal size. Detects label bounds, trims margins, supports 2-up A4 sheets. 100% browser-based.',
      h1: 'Flipkart Label Cropper (4 x 6 Thermal)',
      subtitle: 'Turn A4 Flipkart label PDFs into print-ready thermal pages — content detected and trimmed automatically.',
      keywords: ['flipkart label cropper', 'flipkart shipping label thermal', 'flipkart label 4x6', 'thermal label printer flipkart', 'flipkart label pdf crop'],
    },
    content: {
      howToSteps: [
        'Drop the Flipkart shipping label PDF you downloaded from the seller panel.',
        'The engine scans each page, detects the label content and trims empty margins.',
        'Download the thermal-sized PDF and print at 100% scale on your 4 x 6 roll.',
      ],
      specsTable: [
        { label: 'Output page', value: '100 x 150 mm (4 x 6 inch) thermal standard' },
        { label: 'Content detection', value: 'Automatic white-margin trim + 2-up sheet splitting' },
        { label: 'Render quality', value: '216 DPI source, 300 DPI output canvas' },
        { label: 'Supported inputs', value: 'Single-label A4 and 2-up landscape sheets' },
      ],
      features: [
        'Automatic label-boundary detection — no manual crop boxes',
        'Splits two-up A4 sheets into individual thermal labels',
        'Content is centered on the 4 x 6 page for perfect print alignment',
        'Outputs a print-ready PDF at thermal printer dimensions',
        'Runs offline in your browser — label data stays private',
      ],
      faqs: [
        {
          question: 'What size do thermal printers use for Flipkart labels?',
          answer:
            'The standard shipping label roll is 4 x 6 inches (100 x 150 mm). This tool maps the detected label onto exactly that page size.',
        },
        {
          question: 'My A4 sheet has two labels side by side. Is that handled?',
          answer:
            'Yes — wide pages are split into left and right halves, each is cropped separately, and both appear as individual thermal pages in the output.',
        },
        {
          question: 'Should I change printer scale settings?',
          answer:
            'Set the print dialog to 100% / actual size and turn off fit-to-page. The PDF is already sized for the roll.',
        },
        {
          question: 'Will the barcode still scan after cropping?',
          answer:
            'Yes — cropping only removes blank margins; the barcode and text are re-rendered at high resolution and remain scannable.',
        },
      ],
    },
    relatedSlugs: ['meesho-label-cropper', 'split-pdf', 'compress-pdf', 'merge-pdf', 'pdf-to-jpg', 'image-to-pdf', 'resize-image'],
    priority: 0.7,
  },
  {
    slug: 'meesho-label-cropper',
    name: 'Meesho Label Cropper',
    shortDescription: 'Auto-crop Meesho shipping labels to 100 x 150 mm thermal roll size.',
    category: 'pdf',
    engineType: 'label-cropper',
    icon: 'ShoppingBag',
    defaultConfig: { preset: 'meesho' },
    seo: {
      title: 'Meesho Label Cropper — 4×6 Thermal Size',
      description:
        'Auto-trim Meesho shipping label PDFs and refit them to 100 x 150 mm thermal pages. Content-aware cropping, high-res output, fully in your browser.',
      h1: 'Meesho Label Cropper (4 x 6 Thermal)',
      subtitle: 'Convert Meesho label PDFs to clean thermal pages — margins detected and trimmed automatically.',
      keywords: ['meesho label cropper', 'meesho shipping label thermal', 'meesho label 4x6', 'meesho label pdf crop', 'thermal label meesho'],
    },
    content: {
      howToSteps: [
        'Drop the Meesho label PDF downloaded from the supplier panel.',
        'The engine finds the printed label bounds on every page and trims the whitespace.',
        'Download the thermal PDF and print on 4 x 6 rolls at 100% scale.',
      ],
      specsTable: [
        { label: 'Output page', value: '100 x 150 mm (4 x 6 inch) thermal standard' },
        { label: 'Content detection', value: 'Automatic white-margin detection with padding' },
        { label: 'Render quality', value: '216 DPI source render, 300 DPI output' },
        { label: 'Supported inputs', value: 'Single-label A4 and multi-label sheets' },
      ],
      features: [
        'Content-aware cropping keeps the barcode and manifesto intact',
        'One thermal page per detected label',
        'Clean 300 DPI output canvas prevents blurry prints',
        'Batch-friendly: process daily label files in seconds',
        'No upload — supplier data never leaves your device',
      ],
      faqs: [
        {
          question: 'Do Meesho labels need a specific thermal size?',
          answer:
            'Most sellers print on 4 x 6 inch (100 x 150 mm) rolls, and this tool outputs exactly that page size with the label centered.',
        },
        {
          question: 'My Meesho PDF has the label at the top of an A4 page. Will extra paper be removed?',
          answer:
            'Yes — the auto-crop scans for non-white pixels and keeps only the label area plus a small protective margin.',
        },
        {
          question: 'Is print quality reduced?',
          answer:
            'No. Pages are re-rendered at high resolution before being placed on the thermal page, keeping text and barcodes sharp.',
        },
        {
          question: 'Can I process several label PDFs in a row?',
          answer:
            'Yes — drop a new file any time; each run produces its own downloadable thermal PDF.',
        },
      ],
    },
    relatedSlugs: ['flipkart-label-cropper', 'split-pdf', 'compress-pdf', 'pdf-to-jpg', 'merge-pdf', 'image-to-pdf', 'compress-pdf-to-500kb'],
    priority: 0.7,
  },
];

/* ------------------------------------------------------------------ */
/* Helpers shared by pages, navbar search and footer                   */
/* ------------------------------------------------------------------ */

export function getTool(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function toolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter((tool) => tool.category === category);
}

export function getRelatedTools(tool: Tool): Tool[] {
  const related = tool.relatedSlugs
    .map((slug) => getTool(slug))
    .filter((candidate): candidate is Tool => Boolean(candidate) && candidate?.slug !== tool.slug);
  if (related.length >= 6) return related.slice(0, 8);
  const filler = tools.filter((candidate) => candidate.slug !== tool.slug && !related.includes(candidate));
  return [...related, ...filler].slice(0, 6);
}

export function getCategoryLabel(category: ToolCategory): string {
  return category === 'image' ? 'Image Tools' : 'PDF Tools';
}

/** Keyword search used by the navbar and homepage: matches names, slugs and KB sizes like "50kb". */
export function searchTools(query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored = tools.map((tool) => {
    const haystack = `${tool.name} ${tool.slug} ${tool.seo.title} ${tool.seo.keywords.join(' ')}`.toLowerCase();
    let score = 0;
    if (tool.name.toLowerCase().includes(q) || tool.slug.includes(q)) score += 3;
    if (tool.seo.keywords.some((keyword) => keyword.toLowerCase().includes(q))) score += 2;
    if (haystack.includes(q)) score += 1;
    return { tool, score };
  });
  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .map((entry) => entry.tool);
}
