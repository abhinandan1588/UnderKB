import Link from 'next/link';
import { getCategoryLabel, toolsByCategory, type Tool } from '@/data/tools';
import { ToolIcon } from '@/components/ToolIcon';

export function ToolCard({ tool, compact = false }: { tool: Tool; compact?: boolean }) {
  return (
    <Link
      href={`/${tool.slug}/`}
      className="group card flex flex-col gap-2 p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
        <ToolIcon name={tool.icon} className="h-5 w-5" />
      </span>
      <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">{tool.name}</span>
      {!compact && <span className="text-xs leading-relaxed text-slate-500">{tool.shortDescription}</span>}
    </Link>
  );
}

export function ToolGrid({ tools, compact = false }: { tools: Tool[]; compact?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {tools.map((tool) => (
        <ToolCard key={tool.slug} tool={tool} compact={compact} />
      ))}
    </div>
  );
}

export function CategorizedSection({
  category,
  compact = false,
}: {
  category: 'image' | 'pdf';
  compact?: boolean;
}) {
  const list = toolsByCategory(category);
  return (
    <section aria-labelledby={`${category}-heading`}>
      <h2 id={`${category}-heading`} className="section-title mb-4">
        {getCategoryLabel(category)}
      </h2>
      <ToolGrid tools={list} compact={compact} />
    </section>
  );
}
