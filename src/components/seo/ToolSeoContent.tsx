import { CheckCircle2, CircleHelp, ListOrdered, Table2 } from 'lucide-react';
import type { Tool } from '@/data/tools';

/** Below-the-fold SEO content: 3-step guide, specs table, features and FAQ accordion. */
export function ToolSeoContent({ tool }: { tool: Tool }) {
  const { content } = tool;
  return (
    <div className="mt-10 space-y-10">
      <section aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="section-title mb-5">
          How It Works — 3 Steps
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {content.howToSteps.map((step, index) => (
            <li key={index} className="card p-4">
              <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-slate-600">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {content.specsTable && content.specsTable.length > 0 && (
        <section aria-labelledby="specs">
          <h2 id="specs" className="section-title mb-4 flex items-center gap-2">
            <Table2 className="h-5 w-5 text-indigo-600" aria-hidden />
            Specifications &amp; Use Cases
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[480px] text-left text-sm">
              <tbody>
                {content.specsTable.map((row) => (
                  <tr key={row.label} className="border-b border-slate-100 last:border-0">
                    <th scope="row" className="w-2/5 px-4 py-3 font-semibold text-slate-700">
                      {row.label}
                    </th>
                    <td className="px-4 py-3 text-slate-600">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="features">
        <h2 id="features" className="section-title mb-4 flex items-center gap-2">
          <ListOrdered className="h-5 w-5 text-indigo-600" aria-hidden />
          What Makes It Good
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {content.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm leading-relaxed text-slate-600">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq">
        <h2 id="faq" className="section-title mb-3 flex items-center gap-2">
          <CircleHelp className="h-5 w-5 text-indigo-600" aria-hidden />
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-4">
          {content.faqs.map((faq) => (
            <details key={faq.question} className="faq">
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
