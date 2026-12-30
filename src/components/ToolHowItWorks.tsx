import { ShieldCheck } from "lucide-react";
import { TOOL_GUIDES } from "@/lib/tool-guides";

export function ToolHowItWorks({ slug }: { slug: string }) {
  const guide = TOOL_GUIDES[slug];
  if (!guide) return null;

  return (
    <section className="no-print mt-12 border-t border-[var(--pl-border)] pt-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--pl-subtle)]">
            How it works
          </span>
          <h2 className="mt-1 font-serif text-2xl tracking-tight">
            Quick workflow &amp; local processing
          </h2>
        </div>

        <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--pl-muted)] sm:self-auto">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-[#0F5C45] dark:text-[#F28C28]"
            strokeWidth={1.75}
          />
          <span>{guide.engine}</span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {guide.steps.map((step, index) => (
          <div
            key={step.title}
            className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5"
          >
            <div className="font-mono text-xs font-semibold text-[#0F5C45] dark:text-[#F28C28]">
              0{index + 1}
            </div>
            <h3 className="mt-2 text-sm font-semibold tracking-tight">
              {step.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--pl-muted)]">
              {step.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
