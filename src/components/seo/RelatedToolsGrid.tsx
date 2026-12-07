import type { Tool } from '@/data/tools';
import { ToolGrid } from '@/components/ToolCard';

/** Internal-linking grid shown under every tool page. */
export function RelatedToolsGrid({ tools }: { tools: Tool[] }) {
  if (tools.length === 0) return null;
  return (
    <section aria-labelledby="related-tools" className="mt-10">
      <h2 id="related-tools" className="section-title mb-4">
        Related Tools
      </h2>
      <ToolGrid tools={tools} />
    </section>
  );
}
