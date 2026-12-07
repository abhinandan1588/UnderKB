/**
 * Cross-tool workflow: outputs stay in memory (never on disk / network) and can
 * be passed straight into the next tool via "Continue with..." buttons.
 */

export type FileCategory = 'image' | 'pdf';

export interface Handoff {
  blob: Blob;
  fileName: string;
  fromToolSlug: string;
  category: FileCategory;
}

let pendingHandoff: Handoff | null = null;

/** Store an output so the next tool page can pick it up (client-side only). */
export function stashHandoff(handoff: Handoff): void {
  pendingHandoff = handoff;
}

/** Atomically consume the stored output, if any and if the category matches. */
export function takeHandoff(category: FileCategory): Handoff | null {
  const handoff = pendingHandoff;
  pendingHandoff = null;
  if (handoff && handoff.category === category) return handoff;
  return null;
}

export interface ContinueOption {
  slug: string;
  label: string;
  description: string;
}

const IMAGE_NEXT: ContinueOption[] = [
  { slug: 'image-converter', label: 'Convert Format', description: 'Turn it into JPG, PNG or WebP' },
  { slug: 'resize-image', label: 'Resize / Crop', description: 'Change dimensions or DPI' },
  { slug: 'image-to-pdf', label: 'Convert to PDF', description: 'Bundle it into a PDF document' },
  { slug: 'compress-image', label: 'Compress to Another Size', description: 'Hit a different KB target' },
];

const PDF_NEXT: ContinueOption[] = [
  { slug: 'compress-pdf', label: 'Compress PDF', description: 'Shrink it to an exact KB target' },
  { slug: 'merge-pdf', label: 'Merge with PDFs', description: 'Combine with other documents' },
  { slug: 'split-pdf', label: 'Split / Extract', description: 'Pull out specific pages' },
  { slug: 'pdf-to-jpg', label: 'PDF to JPG', description: 'Export pages as images' },
];

/** Suggested next tools for an output of `category`, excluding the tool just used. */
export function continueOptions(category: FileCategory, excludeSlug?: string): ContinueOption[] {
  const list = category === 'image' ? IMAGE_NEXT : PDF_NEXT;
  return list.filter((option) => option.slug !== excludeSlug).slice(0, 4);
}
